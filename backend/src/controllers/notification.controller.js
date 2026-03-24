const prisma = require('../utils/prisma');

const getNotificationsHandler = async (req, res) => {
  try {
    const { userId } = req.user;

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({ notifications });
  } catch (error) {
    console.error('Get Notifications Error:', error);
    return res.status(500).json({ message: 'Failed to fetch notifications' });
  }
};

const markAsReadHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const notification = await prisma.notification.findUnique({
      where: { id }
    });

    if (!notification || notification.userId !== userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });

    return res.status(200).json({ message: 'Marked as read', notification: updatedNotification });
  } catch (error) {
    console.error('Mark Notification Read Error:', error);
    return res.status(500).json({ message: 'Failed to mark notification as read' });
  }
};

module.exports = {
  getNotificationsHandler,
  markAsReadHandler
};
