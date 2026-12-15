export interface EmailTaskItem {
  title: string;
  description: string;
  completed: boolean;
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
