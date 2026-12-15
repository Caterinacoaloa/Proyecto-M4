import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { reorderTaskIds } from '../features/tasks/taskHelpers';
import type { Task, UpdateTaskInput } from '../types/task.types';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  onToggle: (task: Task) => Promise<boolean>;
  onEdit: (taskId: string, updates: UpdateTaskInput) => Promise<boolean>;
  onDelete: (taskId: string) => Promise<boolean>;
  reorderable: boolean;
  onReorder: (taskIds: string[]) => Promise<boolean>;
}

export function TodoList({
  tasks,
  loading,
  error,
  onToggle,
  onEdit,
  onDelete,
  reorderable,
  onReorder,
}: TodoListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const reorderedIds = reorderTaskIds(
      tasks.map((task) => task.id),
      String(active.id),
      String(over.id),
    );
    if (reorderedIds) void onReorder(reorderedIds);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="task-list" aria-label="Lista de tareas">
          {tasks.map((task) => (
            <TodoItem
              key={task.id}
              task={task}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
              reorderable={reorderable}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
