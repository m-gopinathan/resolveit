import Notification from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import { assertValidObjectId } from '../utils/objectId.js';

const getIdString = (entity) => {
  if (!entity) return '';
  return (entity._id || entity).toString();
};

const formatNotification = (notification) => ({
  id: getIdString(notification),
  recipient: getIdString(notification.recipient),
  message: notification.message,
  type: notification.type,
  relatedIssue: notification.relatedIssue
    ? {
        id: getIdString(notification.relatedIssue),
        title: notification.relatedIssue.title || undefined,
      }
    : null,
  isRead: Boolean(notification.isRead),
  createdAt: notification.createdAt,
});

/**
 * Creates notifications for one or more recipients (deduplicated, excluding actorId).
 */
export const notifyUsers = async ({ recipientIds = [], actorId, message, type, relatedIssueId = null }) => {
  const actorStr = getIdString(actorId);
  const uniqueIds = [...new Set(recipientIds.map(getIdString).filter((id) => id && id !== actorStr))];

  if (uniqueIds.length === 0) return [];

  const docs = uniqueIds.map((recipient) => ({
    recipient,
    message,
    type,
    relatedIssue: relatedIssueId,
  }));

  return Notification.insertMany(docs);
};

/**
 * Lists notifications for the current user along with unread count.
 */
export const listNotifications = async (currentUser, query = {}) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 15));
  const skip = (page - 1) * limit;

  const filter = { recipient: currentUser._id };

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate('relatedIssue', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: currentUser._id, isRead: false }),
  ]);

  return {
    notifications: notifications.map(formatNotification),
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

/**
 * Returns unread notification count for the current user.
 */
export const getUnreadCount = async (currentUser) => {
  return Notification.countDocuments({ recipient: currentUser._id, isRead: false });
};

/**
 * Marks a single notification as read if owned by the current user.
 */
export const markNotificationAsRead = async (notificationId, currentUser) => {
  assertValidObjectId(notificationId, 'notification ID');
  const notification = await Notification.findById(notificationId).populate('relatedIssue', 'title');

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (getIdString(notification.recipient) !== getIdString(currentUser)) {
    throw new AppError('You do not have permission to update this notification.', 403);
  }

  if (!notification.isRead) {
    notification.isRead = true;
    await notification.save();
  }

  return formatNotification(notification);
};

/**
 * Marks all unread notifications for the current user as read.
 */
export const markAllNotificationsAsRead = async (currentUser) => {
  await Notification.updateMany(
    { recipient: currentUser._id, isRead: false },
    { $set: { isRead: true } }
  );
};
