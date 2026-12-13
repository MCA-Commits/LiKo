import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./api.js";
import "./Notifications.css";

function notificationText(notification) {
  const name = notification.actor?.name || "A LIKO student";
  return notification.type === "friend_request"
    ? `${name} sent you a friend request.`
    : `${name} accepted your friend request.`;
}

function notificationDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function Notifications({ onUnreadCountChange, onOpenFriends }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    const result = await apiRequest("/notifications");
    setNotifications(result.notifications);
    onUnreadCountChange?.(result.unreadCount);
  }, [onUnreadCountChange]);

  useEffect(() => {
    let cancelled = false;
    const refresh = () => apiRequest("/notifications")
      .then((result) => {
        if (cancelled) return;
        setNotifications(result.notifications);
        onUnreadCountChange?.(result.unreadCount);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Could not load notifications.");
      });
    refresh().finally(() => {
        if (!cancelled) setLoading(false);
      });
    const refreshTimer = window.setInterval(refresh, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
    };
  }, [onUnreadCountChange]);

  const markAllRead = async () => {
    try {
      await apiRequest("/notifications/read", { method: "PATCH", body: JSON.stringify({}) });
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
      onUnreadCountChange?.(0);
    } catch (requestError) {
      setError(requestError.message || "Could not update notifications.");
    }
  };

  const openNotification = async (notification) => {
    if (!notification.readAt) {
      try {
        await apiRequest(`/notifications/${notification._id}/read`, { method: "PATCH", body: JSON.stringify({}) });
        setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, readAt: new Date().toISOString() } : item));
        await loadNotifications();
      } catch (requestError) {
        setError(requestError.message || "Could not update this notification.");
      }
    }
    onOpenFriends?.(notification.type === "friend_request" ? "requests" : "friends");
  };

  return (
    <section className="notifications-page">
      <header className="notifications-heading">
        <div><span className="notifications-eyebrow">CAMPUS UPDATES</span><h1>Notifications</h1><p>Friend requests and updates to your connections.</p></div>
        <button type="button" onClick={markAllRead}>Mark all as read</button>
      </header>
      {error && <p className="notifications-error" role="alert">{error}</p>}
      {loading ? <div className="notifications-empty" role="status">Loading notifications…</div> : notifications.length ? (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <button type="button" className={`notification-item${notification.readAt ? "" : " unread"}`} key={notification._id} onClick={() => openNotification(notification)}>
              <span className="notification-icon" aria-hidden="true">{notification.type === "friend_request" ? "♧" : "♥"}</span>
              <span className="notification-copy"><strong>{notificationText(notification)}</strong><small>{notificationDate(notification.createdAt)}</small></span>
              {!notification.readAt && <span className="notification-unread-dot" aria-label="Unread" />}
              {notification.type === "friend_request" && <span className="notification-action">Review request →</span>}
            </button>
          ))}
        </div>
      ) : <div className="notifications-empty"><span aria-hidden="true">♧</span><h2>You’re all caught up</h2><p>Friend requests and connection updates will appear here.</p></div>}
    </section>
  );
}
