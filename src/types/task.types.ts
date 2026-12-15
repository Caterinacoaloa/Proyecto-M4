export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  completed: boolean;
  dueDate: string | null;
  priority: TaskPriority;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  dueDate: string | null;
  priority: TaskPriority;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  completed?: boolean;
  dueDate?: string | null;
  priority?: TaskPriority;
}

export type TaskFilter = 'all' | 'pending' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskSortMode = 'manual' | 'priority' | 'dueDate';
