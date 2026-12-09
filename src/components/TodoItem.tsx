import { useState, type FormEvent } from 'react';
import type { Task, UpdateTaskInput } from '../types/task.types';
import { formatDate } from '../utils/formatDate';
import { hasTaskErrors, validateTaskInput, type TaskFormErrors } from '../utils/validators';

interface TodoItemProps {
  task: Task;
  onToggle: (task: Task) => Promise<boolean>;
  onEdit: (taskId: string, updates: UpdateTaskInput) => Promise<boolean>;
  onDelete: (taskId: string) => Promise<boolean>;
}

export function TodoItem({ task, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [busy, setBusy] = useState(false);

  function startEditing() {
    setEditTitle(task.title);
    setEditDescription(task.description);
    setErrors({});
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setErrors({});
  }

  async function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateTaskInput(editTitle, editDescription);
    setErrors(validationErrors);
    if (hasTaskErrors(validationErrors)) {
      return;
    }

    setBusy(true);
    const updated = await onEdit(task.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
    });
    setBusy(false);

    if (updated) {
      setIsEditing(false);
    }
  }

  async function handleToggle() {
    setBusy(true);
    await onToggle(task);
    setBusy(false);
  }

  async function handleDelete() {
    setBusy(true);
    await onDelete(task.id);
    setBusy(false);
  }

  if (isEditing) {
    return (
      <li className="task-card task-card--editing">
        <form onSubmit={(e) => void handleSaveEdit(e)} noValidate className="edit-task-form">
          <div className="form-group">
            <label htmlFor={`edit-title-${task.id}`}>Título</label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              disabled={busy}
              maxLength={120}
            />
            {errors.title && (
              <p className="field-error" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor={`edit-desc-${task.id}`}>Descripción</label>
            <textarea
              id={`edit-desc-${task.id}`}
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              disabled={busy}
              maxLength={1000}
            />
            {errors.description && (
              <p className="field-error" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          <div className="task-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={cancelEditing}
              disabled={busy}
            >
              Cancelar
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`task-card ${task.completed ? 'task-card--completed' : ''}`}>
      <div className="task-main">
        <label className="checkbox-wrapper">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => void handleToggle()}
            disabled={busy}
            aria-label={`Marcar "${task.title}" como ${task.completed ? 'pendiente' : 'completada'}`}
          />
          <span className="task-title">{task.title}</span>
        </label>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          <span className={`status-pill ${task.completed ? 'status-pill--done' : 'status-pill--pending'}`}>
            {task.completed ? 'Completada' : 'Pendiente'}
          </span>
          <span className="task-date">{formatDate(task.createdAt)}</span>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={startEditing}
          disabled={busy}
        >
          Editar
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => void handleDelete()}
          disabled={busy}
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
