import { describe, expect, it } from 'vitest';
import { filterTasks, getTaskStats } from '../../src/features/tasks/taskHelpers';
import type { Task } from '../../src/types/task.types';

const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    userId: 'user-1',
    title: 'Configurar Firebase',
    description: 'Auth y Firestore',
    completed: true,
    createdAt: new Date('2026-01-01T10:00:00Z'),
    updatedAt: new Date('2026-01-01T10:00:00Z'),
  },
  {
    id: '2',
    userId: 'user-1',
    title: 'Escribir tests',
    description: 'Vitest + Testing Library',
    completed: false,
    createdAt: new Date('2026-01-02T10:00:00Z'),
    updatedAt: new Date('2026-01-02T10:00:00Z'),
  },
];

describe('taskHelpers', () => {
  it('filtra correctamente por all, pending y completed', () => {
    expect(filterTasks(SAMPLE_TASKS, 'all')).toHaveLength(2);
    expect(filterTasks(SAMPLE_TASKS, 'pending').map((t) => t.id)).toEqual(['2']);
    expect(filterTasks(SAMPLE_TASKS, 'completed').map((t) => t.id)).toEqual(['1']);
  });

  it('calcula correctamente las estadísticas del tablero', () => {
    expect(getTaskStats(SAMPLE_TASKS)).toEqual({
      total: 2,
      completed: 1,
      pending: 1,
    });
  });
});
