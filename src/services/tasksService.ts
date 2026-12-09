import {
  addDoc,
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
        return {
          id: docSnapshot.id,
          userId: String(data.userId ?? userId),
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          completed: Boolean(data.completed),
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });

      tasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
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

  await updateDoc(taskRef, payload);
}

export async function deleteTask(taskId: string): Promise<void> {
  const taskRef = doc(requireDb(), TASKS_COLLECTION, taskId);
  await deleteDoc(taskRef);
}
