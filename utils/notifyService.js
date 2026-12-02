import { store } from './dataStore.js';
import { sendMailSafe } from '../config/mailer.js';

let ioInstance = null;

export function setSocketIO(io) {
  ioInstance = io;
}

export function getSocketIO() {
  return ioInstance;
}

export async function notifyUser({
  userId,
  userEmail,
  title,
  message,
  type = 'system',
  relatedId = '',
  emailPayload = null,
}) {
  if (!userId) return null;

  const notification = await store.notifications.create({
    user: userId,
    title,
    message,
    type,
    relatedId: String(relatedId || ''),
  });

  if (ioInstance) {
    ioInstance.to(`user:${String(userId)}`).emit('notification:new', notification);
  }

  if (emailPayload && userEmail) {
    sendMailSafe({
      to: userEmail,
      ...emailPayload,
    }).catch(() => {});
  }

  return notification;
}

export function broadcastToRoles(roles = ['admin', 'staff'], event, payload) {
  if (!ioInstance) return;
  for (const role of roles) {
    ioInstance.to(`role:${role}`).emit(event, payload);
  }
}
