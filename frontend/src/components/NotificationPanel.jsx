// NotificationPanel.jsx
import { useState } from "react";
import { Bell, X, Check, Clock, AlertCircle } from "lucide-react";

export default function NotificationPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications] = useState([
    { id: 1, title: "New task assigned", message: "You have a new task to review", time: "5 min ago", read: false },
    { id: 2, title: "Task completed", message: "Project milestone achieved", time: "1 hour ago", read: false },
    { id: 3, title: "Deadline reminder", message: "Task due in 2 days", time: "3 hours ago", read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="notification-panel-wrapper">
      <button 
        className="notification-btn" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && <span className="notification-dot"></span>}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <span className="notification-title">Notifications</span>
            <button onClick={() => setIsOpen(false)} className="notification-close">
              <X size={16} />
            </button>
          </div>
          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={24} />
                <p>No notifications</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div key={notification.id} className={`notification-item ${notification.read ? 'read' : ''}`}>
                  <div className="notification-icon">
                    {notification.read ? <Check size={16} /> : <AlertCircle size={16} />}
                  </div>
                  <div className="notification-content">
                    <div className="notification-item-title">{notification.title}</div>
                    <div className="notification-item-message">{notification.message}</div>
                    <div className="notification-item-time">{notification.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}