// Notification Model 
const { db } = require('../config/database');

class Notification {
  static async findByUserId(userId, filter = 'all') {
    return new Promise((resolve, reject) => {
      let sql = 'SELECT * FROM notifications WHERE user_id = ?';
      if (filter === 'unread') {
        sql += ' AND is_read = 0';
      } else if (filter === 'urgent') {
        sql += ' AND is_urgent = 1';
      }
      sql += ' ORDER BY created_at DESC';

      db.all(sql, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static async create(notificationData) {
    return new Promise((resolve, reject) => {
      const {
        type, icon, title, description, subText,
        colorClass, actionButton, actionUrl,
        userId, isUrgent
      } = notificationData;

      const sql = `
        INSERT INTO notifications (
          type, icon, title, description, sub_text,
          color_class, action_button, action_url,
          user_id, is_urgent
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.run(sql, [
        type, icon, title, description, subText,
        colorClass, actionButton, actionUrl,
        userId, isUrgent ? 1 : 0
      ], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      });
    });
  }

  static async markAsRead(id) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE notifications SET is_read = 1 WHERE id = ?',
        [id],
        (err) => {
          if (err) reject(err);
          else resolve({ success: true });
        }
      );
    });
  }
}

module.exports = Notification;
