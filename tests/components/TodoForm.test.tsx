import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TodoForm } from '../../src/components/TodoForm';

describe('TodoForm', () => {
  it('muestra error de validación si se intenta enviar sin título', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue(true);

    render(<TodoForm onSubmit={handleSubmit} />);

    await user.click(screen.getByRole('button', { name: /agregar tarea/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'El título de la tarea es obligatorio.',
    );
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('envía los datos recortados y limpia el formulario cuando onSubmit retorna true', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue(true);

    render(<TodoForm onSubmit={handleSubmit} />);

    const titleInput = screen.getByLabelText(/título/i);
    const descriptionInput = screen.getByLabelText(/descripción/i);

    await user.type(titleInput, '  Preparar deploy  ');
    await user.type(descriptionInput, '  Configurar variables en Vercel  ');
    await user.click(screen.getByRole('button', { name: /agregar tarea/i }));

    expect(handleSubmit).toHaveBeenCalledWith({
      title: 'Preparar deploy',
      description: 'Configurar variables en Vercel',
      dueDate: null,
      priority: 'medium',
    });
    expect(titleInput).toHaveValue('');
    expect(descriptionInput).toHaveValue('');
  });

  it('incluye la fecha de vencimiento y prioridad elegidas', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue(true);

    render(<TodoForm onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText(/título/i), 'Entrega final');
    await user.type(screen.getByLabelText(/fecha de vencimiento/i), '2026-12-20');
    await user.selectOptions(screen.getByLabelText(/^prioridad$/i), 'high');
    await user.click(screen.getByRole('button', { name: /agregar tarea/i }));

    expect(handleSubmit).toHaveBeenCalledWith({
      title: 'Entrega final',
      description: '',
      dueDate: '2026-12-20',
      priority: 'high',
    });
  });

  it('conserva los valores ingresados si onSubmit falla y retorna false', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue(false);

    render(<TodoForm onSubmit={handleSubmit} />);

    const titleInput = screen.getByLabelText(/título/i);
    await user.type(titleInput, 'Tarea que falla');
    await user.click(screen.getByRole('button', { name: /agregar tarea/i }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(titleInput).toHaveValue('Tarea que falla');
  });
});
