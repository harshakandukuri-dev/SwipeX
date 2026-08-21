import api from "./api";
import type { Notification } from "../types";

export const listNotifications = (unreadOnly = false) =>
  api.get<Notification[]>("/notifications", { params: { limit: 20, unread_only: unreadOnly } });

export const unreadCount = () => api.get<{ unread: number }>("/notifications/unread-count");

export const markRead = (id: number) => api.put<Notification>(`/notifications/${id}/read`);

export const markAllRead = () => api.put("/notifications/read-all");
