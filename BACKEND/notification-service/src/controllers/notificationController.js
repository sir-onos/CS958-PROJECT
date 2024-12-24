// Notification Controller 
const Notification = require('../models/Notification');

const getNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const { filter } = req.query;
    const notifications = await Notification.findByUserId(userId, filter);
    res.json(notifications);
  } catch (error) {
    console.error('Failed to fetch notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

const createNotification = async (req, res) => {
  try {
    const result = await Notification.create(req.body);
    res.status(201).json(result);
  } catch (error) {
    console.error('Failed to create notification:', error);
    res.status(500).json({ error: 'Failed to create notification' });
  }
};

const markAsRead = async (req, res) => {
  try {
    const result = await Notification.markAsRead(req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
};

module.exports = {
  getNotifications,
  createNotification,
  markAsRead
};