import {
  SESClient,
  SendEmailCommand,
  VerifyEmailIdentityCommand,
} from '@aws-sdk/client-ses';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleAuth } from 'google-auth-library';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const firebaseSigningKeys = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);

interface EmailTaskItem {
  title: string;
  description: string;
  completed: boolean;
  dueDate?: string | null;
  priority?: 'low' | 'medium' | 'high';
}

interface RequestBody {
  recipientEmail?: string;
  userName?: string;
  tasks?: EmailTaskItem[];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildSummaryContent(tasks: EmailTaskItem[], userName?: string) {
  const completedTasks = tasks.filter((t) => t.completed);
  const pendingTasks = tasks.filter((t) => !t.completed);
  const greetingName = userName ? escapeHtml(userName) : 'Usuario';

  const textLines = [
    `Hola ${userName || 'Usuario'},`,
    '',
    `Resumen de tus tareas en TaskFlow:`,
    `- Total: ${tasks.length}`,
    `- Pendientes: ${pendingTasks.length}`,
    `- Completadas: ${completedTasks.length}`,
    '',
    tasks.length === 0
      ? 'No tenés tareas registradas todavía.'
      : tasks
          .map(
            (task, index) =>
              `${index + 1}. [${task.completed ? 'Completada' : 'Pendiente'}] ${task.title}${
                task.description ? ` — ${task.description}` : ''
              }${task.priority ? ` — Prioridad: ${task.priority}` : ''}${
                task.dueDate ? ` — Vence: ${task.dueDate}` : ''
              }`,
          )
          .join('\n'),
  ];

  const listItemsHtml =
    tasks.length === 0
      ? '<p>No tenés tareas registradas todavía.</p>'
      : `<ul>${tasks
          .map(
            (task) =>
              `<li><strong>[${task.completed ? 'Completada' : 'Pendiente'}]</strong> ${escapeHtml(
                task.title,
              )}${task.description ? ` — ${escapeHtml(task.description)}` : ''}${
                task.priority ? ` — Prioridad: ${escapeHtml(task.priority)}` : ''
              }${task.dueDate ? ` — Vence: ${escapeHtml(task.dueDate)}` : ''}</li>`,
          )
          .join('')}</ul>`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5;">
      <h2>Resumen de tareas — TaskFlow</h2>
      <p>Hola <strong>${greetingName}</strong>,</p>
      <p>Este es el estado actual de tus tareas:</p>
      <ul>
        <li><strong>Total:</strong> ${tasks.length}</li>
        <li><strong>Pendientes:</strong> ${pendingTasks.length}</li>
        <li><strong>Completadas:</strong> ${completedTasks.length}</li>
      </ul>
      <h3>Detalle</h3>
      ${listItemsHtml}
    </div>
  `;

  return {
    text: textLines.join('\n'),
    html,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Usá POST.' });
  }

  const authorization = req.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Iniciá sesión para enviar el resumen.' });
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountJson) {
    return res.status(500).json({
      error: 'Falta FIREBASE_SERVICE_ACCOUNT_JSON en el servidor.',
    });
  }

  let serviceAccount: Record<string, string>;
  try {
    serviceAccount = JSON.parse(serviceAccountJson) as Record<string, string>;
  } catch {
    return res.status(500).json({
      error: 'FIREBASE_SERVICE_ACCOUNT_JSON no contiene JSON válido.',
    });
  }

  let authenticatedEmail: string | undefined;
  let authenticatedUid: string;
  try {
    const idToken = authorization.slice('Bearer '.length);
    const projectId = serviceAccount.project_id;
    if (!projectId) {
      throw new Error('La cuenta de servicio no incluye project_id.');
    }

    const { payload } = await jwtVerify(idToken, firebaseSigningKeys, {
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
    });
    if (!payload.sub) {
      throw new Error('El token no contiene el identificador del usuario.');
    }
    authenticatedUid = payload.sub;
    authenticatedEmail = typeof payload.email === 'string' ? payload.email : undefined;
  } catch {
    return res.status(401).json({ error: 'La sesión no es válida o expiró.' });
  }

  const region = process.env.AWS_REGION;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  const fromEmail = process.env.AWS_SES_FROM_EMAIL;

  if (!region || !accessKeyId || !secretAccessKey || !fromEmail) {
    return res.status(500).json({
      error:
        'Faltan variables de entorno de AWS SES en el servidor (AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SES_FROM_EMAIL).',
    });
  }

  const body = (req.body ?? {}) as RequestBody;
  const recipientEmail = typeof body.recipientEmail === 'string' ? body.recipientEmail.trim() : '';

  if (!recipientEmail || !recipientEmail.includes('@')) {
    return res.status(400).json({ error: 'El email destinatario no es válido.' });
  }

  if (!authenticatedEmail || recipientEmail.toLowerCase() !== authenticatedEmail.toLowerCase()) {
    return res.status(403).json({
      error: 'Solo podés enviar el resumen al email asociado a tu cuenta.',
    });
  }

  let sanitizedTasks: EmailTaskItem[] = [];
  try {
    const googleAuth = new GoogleAuth({
      credentials: serviceAccount,
      scopes: ['https://www.googleapis.com/auth/datastore'],
    });
    const accessToken = await googleAuth.getAccessToken();
    if (!accessToken) {
      throw new Error('No se pudo obtener autorización para Firestore.');
    }

    const projectId = serviceAccount.project_id;
    const firestoreUrl =
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/tasks?pageSize=500`;
    const firestoreResponse = await fetch(firestoreUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!firestoreResponse.ok) {
      const responseText = await firestoreResponse.text();
      throw new Error(
        `Firestore rechazó la consulta (${firestoreResponse.status}): ${responseText}`,
      );
    }

    const firestoreData = (await firestoreResponse.json()) as {
      documents?: Array<{
        fields?: Record<
          string,
          { stringValue?: string; booleanValue?: boolean }
        >;
      }>;
    };

    sanitizedTasks = (firestoreData.documents ?? [])
      .map((taskDocument) => {
        const fields = taskDocument.fields ?? {};
        return {
          userId: fields.userId?.stringValue,
          title: fields.title?.stringValue ?? '',
          description: fields.description?.stringValue ?? '',
          completed: fields.completed?.booleanValue === true,
          dueDate: fields.dueDate?.stringValue || null,
          priority:
            fields.priority?.stringValue === 'low' || fields.priority?.stringValue === 'high'
              ? fields.priority.stringValue
              : 'medium',
        };
      })
      .filter((task) => task.userId === authenticatedUid)
      .map(({ title, description, completed }) => ({
        title,
        description,
        completed,
      }));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido.';
    return res.status(500).json({
      error: `No se pudieron cargar tus tareas para el resumen: ${message}`,
    });
  }

  const { html, text } = buildSummaryContent(sanitizedTasks, body.userName);

  const sesClient = new SESClient({
    region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  try {
    const command = new SendEmailCommand({
      Source: fromEmail,
      Destination: {
        ToAddresses: [recipientEmail],
      },
      Message: {
        Subject: {
          Charset: 'UTF-8',
          Data: `TaskFlow: Resumen de tareas (${sanitizedTasks.length})`,
        },
        Body: {
          Text: { Charset: 'UTF-8', Data: text },
          Html: { Charset: 'UTF-8', Data: html },
        },
      },
    });

    const result = await sesClient.send(command);

    return res.status(200).json({
      message: `Resumen enviado correctamente a ${recipientEmail}.`,
      messageId: result.MessageId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido en AWS SES.';
    const isUnverifiedIdentity =
      message.includes('Email address is not verified') ||
      message.includes('identities failed the check');

    if (isUnverifiedIdentity) {
      try {
        const identitiesToVerify = new Set([recipientEmail, fromEmail]);
        for (const emailAddress of identitiesToVerify) {
          await sesClient.send(new VerifyEmailIdentityCommand({ EmailAddress: emailAddress }));
        }

        return res.status(200).json({
          message: `SES envió un enlace de verificación a ${recipientEmail} y, si hacía falta, al remitente. Confirmá los enlaces y volvé a enviar el resumen.`,
          verificationRequired: true,
        });
      } catch (verificationError) {
        const verificationMessage =
          verificationError instanceof Error
            ? verificationError.message
            : 'Error desconocido al solicitar la verificación.';
        return res.status(500).json({
          error: `No se pudo solicitar la verificación de email. Revisá que las credenciales IAM tengan permiso ses:VerifyEmailIdentity. Detalle: ${verificationMessage}`,
        });
      }
    }

    return res.status(500).json({
      error: `No se pudo enviar el email mediante AWS SES: ${message}`,
    });
  }
}
