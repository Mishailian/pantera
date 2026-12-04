export type NotificationCategory =
  "request" | "message" | "assignment" | "role_request" | "system";

export type NotificationEvent =
  | "request.created"
  | "request.approved"
  | "request.archived"
  | "request.restored"
  | "request.item_assigned"
  | "request.item_completed"
  | "conversation.message_created"
  | "role_request.created"
  | "role_request.reviewed";

export interface Notification {
  id: number;
  recipient_id: number;

  category: NotificationCategory;
  event_type: NotificationEvent | (string & {});

  title: string;
  body: string | null;

  actor_id: number | null;
  request_id: number | null;
  conversation_id: number | null;

  // Внутренний маршрут Pantera, проверенный сервером.
  href: string | null;

  created_at: string;
  read_at: string | null;
}

export interface NotificationPage {
  items: Notification[];
  unread_count: number;
  total: number;
  page: number;
  pages: number;
}
