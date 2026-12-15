import {
  addDoc,
  writeBatch,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import type { CreateTaskInput, Task, UpdateTaskInput } from '../types/task.types';
import { db } from './firebase';

const TASKS_COLLECTION = 'tasks';

function requireDb(): Firestore {
  if (!db) {
    throw new Error('Cloud Firestore no está configurado. Completá tu archivo .env.');
  }
  return db;
}

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value instanceof Date) {
    return value;
  }
  return new Date();
}

/**
 * Se suscribe en tiempo real a las tareas del usuario autenticado usando onSnapshot.
 * Filtramos por userId en Firestore y ordenamos en memoria para evitar requerir índices compuestos manuales.
 */
export function subscribeToUserTasks(
  userId: string,
  onData: (tasks: Task[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  if (!db) {
    onError(new Error('Cloud Firestore no está configurado.'));
    return () => {};
  }

  const tasksQuery = query(
    collection(db, TASKS_COLLECTION),
    where('userId', '==', userId),
  );

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const tasks: Task[] = snapshot.docs.map((docSnapshot) => {
        const data = docSnapshot.data();
        const createdAt = toDate(data.createdAt);
        return {
          id: docSnapshot.id,
          userId: String(data.userId ?? userId),
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          completed: Boolean(data.completed),
          dueDate: typeof data.dueDate === 'string' && data.dueDate ? data.dueDate : null,
          priority:
            data.priority === 'low' || data.priority === 'high' ? data.priority : 'medium',
          sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : -createdAt.getTime(),
          createdAt,
          updatedAt: toDate(data.updatedAt),
        };
      });

      tasks.sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.getTime() - a.createdAt.getTime());
      onData(tasks);
    },
    (error) => {
      onError(error);
    },
  );
}

export async function createTask(userId: string, input: CreateTaskInput): Promise<string> {
  const docRef = await addDoc(collection(requireDb(), TASKS_COLLECTION), {
    userId,
    title: input.title.trim(),
    description: input.description.trim(),
    completed: false,
    dueDate: input.dueDate ?? '',
    priority: input.priority,
    sortOrder: -Date.now(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateTask(taskId: string, updates: UpdateTaskInput): Promise<void> {
  const taskRef = doc(requireDb(), TASKS_COLLECTION, taskId);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.title !== undefined) {
    payload.title = updates.title.trim();
  }
  if (updates.description !== undefined) {
    payload.description = updates.description.trim();
  }
  if (updates.completed !== undefined) {
    payload.completed = updates.completed;
  }
  if (updates.dueDate !== undefined) {
    payload.dueDate = updates.dueDate ?? '';
  }
  if (updates.priority !== undefined) {
    payload.priority = updates.priority;
  }

  await updateDoc(taskRef, payload);
}

export async function reorderTasks(taskIds: string[]): Promise<void> {
  const firestore = requireDb();

  for (let offset = 0; offset < taskIds.length; offset += 500) {
    const batch = writeBatch(firestore);

    taskIds.slice(offset, offset + 500).forEach((taskId, index) => {
      batch.update(doc(firestore, TASKS_COLLECTION, taskId), {
        sortOrder: offset + index,
      });
    });

    await batch.commit();
  }
}

export async function deleteTask(taskId: string): Promise<void> {
  const taskRef = doc(requireDb(), TASKS_COLLECTION, taskId);
  await deleteDoc(taskRef);
}
