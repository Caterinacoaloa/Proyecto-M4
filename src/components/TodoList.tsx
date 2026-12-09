import type { Task, UpdateTaskInput } from '../types/task.types';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  onToggle: (task: Task) => Promise<boolean>;
  onEdit: (taskId: string, updates: UpdateTaskInput) => Promise<boolean>;
  onDelete: (taskId: string) => Promise<boolean>;
}

export function TodoList({
  tasks,
  loading,
  error,
  onToggle,
  onEdit,
  onDelete,
}: TodoListProps) {
  if (loading) {
    return (
      <div className="card state-card" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="muted-text">Cargando tus tareas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card alert alert-error" role="alert">
        {error}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card state-card">
        <p className="empty-title">No hay tareas para mostrar</p>
        <p className="muted-text">Creá tu primera tarea usando el formulario.</p>
      </div>
    );
  }

  return (
    <ul className="task-list" aria-label="Lista de tareas">
      {tasks.map((task) => (
        <TodoItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
