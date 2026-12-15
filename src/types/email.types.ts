import type { TaskPriority } from './task.types';

export interface EmailTaskItem {
  title: string;
  description: string;
  completed: boolean;
  dueDate?: string | null;
  priority?: TaskPriority;
}

export interface TaskSummaryPayload {
  recipientEmail: string;
  userName?: string;
  tasks: EmailTaskItem[];
}

export interface SendSummaryResponse {
  message: string;
  messageId?: string;
  verificationRequired?: boolean;
}
