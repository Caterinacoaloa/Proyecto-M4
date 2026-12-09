import type { SendSummaryResponse, TaskSummaryPayload } from '../types/email.types';

/**
 * Llama a nuestra función serverless (/api/send-summary).
 * El navegador nunca habla directo con AWS SES ni conoce sus credenciales.
 */
export async function sendTasksSummaryEmail(
  payload: TaskSummaryPayload,
): Promise<SendSummaryResponse> {
  const response = await fetch('/api/send-summary', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as Partial<SendSummaryResponse> & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || 'No se pudo enviar el resumen por email.');
  }

  return {
    message: data.message || 'Resumen enviado correctamente.',
    messageId: data.messageId,
  };
}
