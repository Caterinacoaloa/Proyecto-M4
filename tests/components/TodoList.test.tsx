import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TodoList } from '../../src/components/TodoList';
import type { Task } from '../../src/types/task.types';

const MOCK_TASKS: Task[] = [
  {
    id: 'task-1',
    userId: 'user-1',
    title: 'Implementar CRUD',
    description: 'Usar onSnapshot en Firestore',
    completed: false,
    dueDate: null,
    priority: 'medium',
    sortOrder: 0,
    createdAt: new Date('2026-03-01T12:00:00Z'),
    updatedAt: new Date('2026-03-01T12:00:00Z'),
  },
];

describe('TodoList', () => {
  it('muestra indicador de carga mientras loading es true', () => {
    render(
      <TodoList
        tasks={[]}
        loading={true}
        error={null}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        reorderable={false}
        onReorder={vi.fn().mockResolvedValue(true)}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/cargando tus tareas/i);
  });

  it('muestra mensaje de error cuando falla la carga de tareas', () => {
    render(
      <TodoList
        tasks={[]}
        loading={false}
        error="Error de permisos en Firestore"
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        reorderable={false}
        onReorder={vi.fn().mockResolvedValue(true)}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Error de permisos en Firestore');
  });

  it('muestra estado vacío cuando no hay tareas', () => {
    render(
      <TodoList
        tasks={[]}
        loading={false}
        error={null}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        reorderable={false}
        onReorder={vi.fn().mockResolvedValue(true)}
      />,
    );

    expect(screen.getByText(/no hay tareas para mostrar/i)).toBeInTheDocument();
  });

  it('permite completar, editar y eliminar una tarea', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn().mockResolvedValue(true);
    const onEdit = vi.fn().mockResolvedValue(true);
    const onDelete = vi.fn().mockResolvedValue(true);
    const onReorder = vi.fn().mockResolvedValue(true);

    render(
      <TodoList
        tasks={MOCK_TASKS}
        loading={false}
        error={null}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        reorderable={true}
        onReorder={onReorder}
      />,
    );

    // Completar tarea
    await user.click(screen.getByRole('checkbox'));
    expect(onToggle).toHaveBeenCalledWith(MOCK_TASKS[0]);

    // Editar tarea
    await user.click(screen.getByRole('button', { name: /editar/i }));
    const editTitleInput = screen.getByLabelText(/título/i);
    await user.clear(editTitleInput);
    await user.type(editTitleInput, 'CRUD actualizado');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    expect(onEdit).toHaveBeenCalledWith('task-1', {
      title: 'CRUD actualizado',
      description: 'Usar onSnapshot en Firestore',
      dueDate: null,
      priority: 'medium',
    });

    // Eliminar tarea
    await user.click(screen.getByRole('button', { name: /eliminar/i }));
    expect(onDelete).toHaveBeenCalledWith('task-1');
  });
});
