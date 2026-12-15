import { useCallback, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  reorderTasks,
  subscribeToUserTasks,
  updateTask,
} from '../services/tasksService';
import type { CreateTaskInput, Task, UpdateTaskInput } from '../types/task.types';

export interface UseTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  actionError: string | null;
  clearActionError: () => void;
  addTask: (input: CreateTaskInput) => Promise<boolean>;
  editTask: (taskId: string, updates: UpdateTaskInput) => Promise<boolean>;
  toggleTask: (task: Task) => Promise<boolean>;
  removeTask: (taskId: string) => Promise<boolean>;
  reorderTasks: (taskIds: string[]) => Promise<boolean>;
}

interface TasksSnapshotState {
  ownerId: string;
  tasks: Task[];
  error: string | null;
}

export function useTasks(userId: string | undefined): UseTasksResult {
  const [snapshotState, setSnapshotState] = useState<TasksSnapshotState | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const unsubscribe = subscribeToUserTasks(
      userId,
      (nextTasks) => {
        setSnapshotState({
          ownerId: userId,
          tasks: nextTasks,
          error: null,
        });
      },
      () => {
        setSnapshotState({
          ownerId: userId,
          tasks: [],
          error: 'No se pudieron cargar tus tareas. Verificá tu conexión o permisos.',
        });
      },
    );

    // Cancela la suscripción en tiempo real al desmontar o cambiar de usuario
    return () => {
      unsubscribe();
    };
  }, [userId]);

  const isCurrentUserSynced = Boolean(userId && snapshotState?.ownerId === userId);
  const loading = Boolean(userId) && !isCurrentUserSynced;
  const tasks = isCurrentUserSynced && snapshotState ? snapshotState.tasks : [];
  const error = isCurrentUserSynced && snapshotState ? snapshotState.error : null;

  const clearActionError = useCallback(() => {
    setActionError(null);
  }, []);

  const addTask = useCallback(
    async (input: CreateTaskInput): Promise<boolean> => {
      if (!userId) {
        setActionError('Debés iniciar sesión para crear una tarea.');
        return false;
      }

      setActionError(null);
      try {
        await createTask(userId, input);
        return true;
      } catch {
        setActionError('Error al crear la tarea. Intentá nuevamente.');
        return false;
      }
    },
    [userId],
  );

  const editTask = useCallback(
    async (taskId: string, updates: UpdateTaskInput): Promise<boolean> => {
      setActionError(null);
      try {
        await updateTask(taskId, updates);
        return true;
      } catch {
        setActionError('Error al actualizar la tarea. Intentá nuevamente.');
        return false;
      }
    },
    [],
  );

  const toggleTask = useCallback(
    async (task: Task): Promise<boolean> => {
      return editTask(task.id, { completed: !task.completed });
    },
    [editTask],
  );

  const removeTask = useCallback(async (taskId: string): Promise<boolean> => {
    setActionError(null);
    try {
      await deleteTask(taskId);
      return true;
    } catch {
      setActionError('Error al eliminar la tarea. Intentá nuevamente.');
      return false;
    }
  }, []);

  const reorderUserTasks = useCallback(async (taskIds: string[]): Promise<boolean> => {
    setActionError(null);
    try {
      await reorderTasks(taskIds);
      return true;
    } catch {
      setActionError('Error al reordenar las tareas. Intentá nuevamente.');
      return false;
    }
  }, []);

  return {
    tasks,
    loading,
    error,
    actionError,
    clearActionError,
    addTask,
    editTask,
    toggleTask,
    removeTask,
    reorderTasks: reorderUserTasks,
  };
}
