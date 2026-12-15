import { describe, expect, it } from 'vitest';
import {
  filterTasks,
  getTaskStats,
  reorderTaskIds,
  sortTasks,
} from '../../src/features/tasks/taskHelpers';
import type { Task } from '../../src/types/task.types';

const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    userId: 'user-1',
    title: 'Configurar Firebase',
    description: 'Auth y Firestore',
    completed: true,
    dueDate: '2026-01-03',
    priority: 'low',
    sortOrder: 1,
    createdAt: new Date('2026-01-01T10:00:00Z'),
    updatedAt: new Date('2026-01-01T10:00:00Z'),
  },
  {
    id: '2',
    userId: 'user-1',
    title: 'Escribir tests',
    description: 'Vitest + Testing Library',
    completed: false,
    dueDate: '2026-01-04',
    priority: 'high',
    sortOrder: 0,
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

  it('ordena por prioridad y vencimiento, dejando tareas sin fecha al final', () => {
    const tasksWithoutDueDate = [
      { ...SAMPLE_TASKS[0], id: '3', dueDate: null, priority: 'high' as const },
    ];

    expect(sortTasks(SAMPLE_TASKS, 'priority').map((task) => task.id)).toEqual(['2', '1']);
    expect(
      sortTasks([...SAMPLE_TASKS, ...tasksWithoutDueDate], 'dueDate').map((task) => task.id),
    ).toEqual(['1', '2', '3']);
  });

  it('reordena por id y devuelve null si el destino no existe o no cambia', () => {
    expect(reorderTaskIds(['a', 'b', 'c'], 'c', 'a')).toEqual(['c', 'a', 'b']);
    expect(reorderTaskIds(['a', 'b'], 'a', 'missing')).toBeNull();
    expect(reorderTaskIds(['a', 'b'], 'a', 'a')).toBeNull();
  });
});
