import { useState, type FormEvent } from 'react';
import type { CreateTaskInput, TaskPriority } from '../types/task.types';
import { hasTaskErrors, validateTaskInput, type TaskFormErrors } from '../utils/validators';

interface TodoFormProps {
  onSubmit: (input: CreateTaskInput) => Promise<boolean>;
}

export function TodoForm({ onSubmit }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateTaskInput(title, description);
    setErrors(validationErrors);
    if (hasTaskErrors(validationErrors)) {
      return;
    }

    setSubmitting(true);
    const created = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null,
      priority,
    });
    setSubmitting(false);

    if (created) {
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('medium');
      setErrors({});
    }
  }

  return (
    <form className="card todo-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
      <h2 className="section-title">Nueva tarea</h2>

      <div className="form-group">
        <label htmlFor="task-title">Título</label>
        <input
          id="task-title"
          name="title"
          type="text"
          placeholder="Ej: Configurar reglas de Firestore"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          disabled={submitting}
          maxLength={120}
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && (
          <p className="field-error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="task-description">Descripción (opcional)</label>
        <textarea
          id="task-description"
          name="description"
          rows={3}
          placeholder="Agregá detalles o pasos a seguir..."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          disabled={submitting}
          maxLength={1000}
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description && (
          <p className="field-error" role="alert">
            {errors.description}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="task-due-date">Fecha de vencimiento (opcional)</label>
        <input
          id="task-due-date"
          name="dueDate"
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          disabled={submitting}
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-priority">Prioridad</label>
        <select
          id="task-priority"
          name="priority"
          value={priority}
          onChange={(event) => {
            const value = event.target.value;
            if (value === 'high' || value === 'medium' || value === 'low') {
              setPriority(value);
            }
          }}
          disabled={submitting}
        >
          <option value="high">Alta</option>
          <option value="medium">Media</option>
          <option value="low">Baja</option>
        </select>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Guardando...' : 'Agregar tarea'}
      </button>
    </form>
  );
}
