import { useState } from 'react';
import { sendTasksSummaryEmail } from '../services/emailService';
import type { Task } from '../types/task.types';

interface EmailSummaryButtonProps {
  userEmail: string | null;
  userName: string | null;
  tasks: Task[];
}

export function EmailSummaryButton({ userEmail, userName, tasks }: EmailSummaryButtonProps) {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    verificationRequired?: boolean;
  } | null>(null);

  async function handleSendSummary() {
    if (!userEmail) {
      setFeedback({
        type: 'error',
        message: 'Tu cuenta no tiene un correo electrónico asociado para recibir el resumen.',
      });
      return;
    }

    setSending(true);
    setFeedback(null);

    try {
      const response = await sendTasksSummaryEmail({
        recipientEmail: userEmail,
        userName: userName ?? undefined,
        tasks: tasks.map((task) => ({
          title: task.title,
          description: task.description,
          completed: task.completed,
          dueDate: task.dueDate,
          priority: task.priority,
        })),
      });

      setFeedback({
        type: response.verificationRequired ? 'info' : 'success',
        message: response.message,
        verificationRequired: response.verificationRequired,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Ocurrió un error al enviar el resumen.';
      setFeedback({
        type: 'error',
        message,
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="email-summary-box">
      <button
        type="button"
        className="btn btn-accent"
        onClick={() => void handleSendSummary()}
        disabled={sending}
      >
        {sending ? 'Enviando resumen...' : 'Enviar resumen por email'}
      </button>

      {feedback?.verificationRequired && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void handleSendSummary()}
          disabled={sending}
        >
          Reenviar correo de verificación
        </button>
      )}

      {feedback && (
        <p
          className={`alert ${
            feedback.type === 'success'
              ? 'alert-success'
              : feedback.type === 'info'
                ? 'alert-warning'
                : 'alert-error'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
