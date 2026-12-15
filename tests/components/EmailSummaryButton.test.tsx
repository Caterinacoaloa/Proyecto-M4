import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailSummaryButton } from '../../src/components/EmailSummaryButton';
import * as emailService from '../../src/services/emailService';
import type { Task } from '../../src/types/task.types';

vi.mock('../../src/services/emailService', () => ({
  sendTasksSummaryEmail: vi.fn(),
}));

const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    userId: 'u1',
    title: 'Probar AWS SES',
    description: 'Desde Vercel Function',
    completed: false,
    dueDate: null,
    priority: 'medium',
    sortOrder: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe('EmailSummaryButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('envía el resumen mediante el servicio serverless y muestra confirmación', async () => {
    const user = userEvent.setup();
    vi.mocked(emailService.sendTasksSummaryEmail).mockResolvedValue({
      message: 'Resumen enviado correctamente a ana@correo.com.',
    });

    render(
      <EmailSummaryButton userEmail="ana@correo.com" userName="Ana" tasks={SAMPLE_TASKS} />,
    );

    await user.click(screen.getByRole('button', { name: /enviar resumen por email/i }));

    expect(emailService.sendTasksSummaryEmail).toHaveBeenCalledWith({
      recipientEmail: 'ana@correo.com',
      userName: 'Ana',
      tasks: [
        {
          title: 'Probar AWS SES',
          description: 'Desde Vercel Function',
          completed: false,
          dueDate: null,
          priority: 'medium',
        },
      ],
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Resumen enviado correctamente a ana@correo.com.',
    );
  });

  it('muestra un mensaje de error claro si falla la función serverless', async () => {
    const user = userEvent.setup();
    vi.mocked(emailService.sendTasksSummaryEmail).mockRejectedValue(
      new Error('Email address is not verified'),
    );

    render(
      <EmailSummaryButton userEmail="ana@correo.com" userName="Ana" tasks={SAMPLE_TASKS} />,
    );

    await user.click(screen.getByRole('button', { name: /enviar resumen por email/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Email address is not verified');
  });

  it('informa que hay que verificar el correo y permite reenviar la verificación', async () => {
    const user = userEvent.setup();
    vi.mocked(emailService.sendTasksSummaryEmail).mockResolvedValue({
      message: 'SES envió un enlace de verificación a ana@correo.com.',
      verificationRequired: true,
    });

    render(
      <EmailSummaryButton userEmail="ana@correo.com" userName="Ana" tasks={SAMPLE_TASKS} />,
    );

    await user.click(screen.getByRole('button', { name: /enviar resumen por email/i }));

    expect(screen.getByRole('status')).toHaveTextContent('enlace de verificación');
    const resendButton = screen.getByRole('button', {
      name: /reenviar correo de verificación/i,
    });
    expect(resendButton).toBeInTheDocument();

    await user.click(resendButton);
    expect(emailService.sendTasksSummaryEmail).toHaveBeenCalledTimes(2);
  });

  it('no intenta enviar si la cuenta no tiene correo electrónico', async () => {
    const user = userEvent.setup();

    render(
      <EmailSummaryButton userEmail={null} userName="Ana" tasks={SAMPLE_TASKS} />,
    );

    await user.click(screen.getByRole('button', { name: /enviar resumen por email/i }));

    expect(emailService.sendTasksSummaryEmail).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'no tiene un correo electrónico asociado',
    );
  });
});
