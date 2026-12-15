import type { Task, TaskFilter, TaskSortMode } from '../../types/task.types';

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  switch (filter) {
    case 'pending':
      return tasks.filter((task) => !task.completed);
    case 'completed':
      return tasks.filter((task) => task.completed);
    case 'all':
    default:
      return tasks;
  }
}

export function sortTasks(tasks: Task[], mode: TaskSortMode): Task[] {
  const priorityRank = { high: 0, medium: 1, low: 2 };

  return [...tasks].sort((a, b) => {
    if (mode === 'priority') {
      const priorityDifference = priorityRank[a.priority] - priorityRank[b.priority];
      if (priorityDifference !== 0) return priorityDifference;
    }

    if (mode === 'dueDate') {
      if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
    }

    return a.sortOrder - b.sortOrder;
  });
}

export function reorderTaskIds(
  taskIds: string[],
  activeId: string,
  overId: string,
): string[] | null {
  const oldIndex = taskIds.indexOf(activeId);
  const newIndex = taskIds.indexOf(overId);
  if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return null;

  const reorderedIds = [...taskIds];
  const [movedId] = reorderedIds.splice(oldIndex, 1);
  reorderedIds.splice(newIndex, 0, movedId);
  return reorderedIds;
}

export function getTaskStats(tasks: Task[]): TaskStats {
  const completed = tasks.filter((task) => task.completed).length;
  return {
    total: tasks.length,
    completed,
    pending: tasks.length - completed,
  };
}
