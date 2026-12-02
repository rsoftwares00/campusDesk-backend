import { store } from '../utils/dataStore.js';
import { ok, fail } from '../utils/response.js';

export async function listNotifications(req, res, next) {
  try {
    const notifications = await store.notifications.findByUser(req.user._id);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return ok(res, { notifications, unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const updated = await store.notifications.markRead(req.params.id, req.user._id);
    if (!updated) {
      return fail(res, 'Notification not found.', 404);
    }
    return ok(res, { notification: updated });
  } catch (err) {
    next(err);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    await store.notifications.markAllRead(req.user._id);
    return ok(res, {}, 'All notifications marked as read.');
  } catch (err) {
    next(err);
  }
}
