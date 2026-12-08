import * as notificationsService from '../services/notificationsService.js';

export async function getNotifications(req, res, next) {
  try {
    const result = await notificationsService.getNotifications(req.user.id, req.validatedQuery || {});
    res.json({ data: result.data, nextCursor: result.nextCursor, unreadCount: result.unreadCount });
  } catch (err) { next(err); }
}

export async function markRead(req, res, next) {
  try {
    const data = await notificationsService.markRead(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function markAllRead(req, res, next) {
  try {
    const data = await notificationsService.markAllRead(req.user.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function deleteNotification(req, res, next) {
  try {
    const data = await notificationsService.deleteNotification(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}
