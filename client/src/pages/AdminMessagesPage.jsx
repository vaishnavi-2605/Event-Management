import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchAdminMessages, fetchAdminUnreadMessageCount, markAdminMessageRead } from "../data/api";
import { getAuth } from "../data/auth";

function formatDateTime(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

function AdminMessagesPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const [busyMessageId, setBusyMessageId] = useState("");

  async function load() {
    const [messagesData, countData] = await Promise.all([
      fetchAdminMessages(),
      fetchAdminUnreadMessageCount()
    ]);
    setMessages(messagesData.messages || []);
    setUnreadCount(Number(countData.unreadCount || 0));
  }

  useEffect(() => {
    const auth = getAuth();
    if (!auth?.token || !["admin", "super_admin"].includes(auth?.user?.role)) {
      navigate("/coordinator/auth");
      return;
    }

    load().catch((err) => setError(err.message || "Failed to load messages."));
  }, []);

  async function handleMarkRead(id) {
    try {
      setBusyMessageId(id);
      setError("");
      await markAdminMessageRead(id);
      await load();
    } catch (err) {
      setError(err.message || "Failed to mark message as read.");
    } finally {
      setBusyMessageId("");
    }
  }

  return (
    <main className="container page">
      <section className="dashboard-hero reveal visible">
        <div>
          <p className="kicker">Admin Panel</p>
          <h1>Contact Messages</h1>
          <p>Unread messages: {unreadCount}</p>
        </div>
        <div className="dashboard-actions">
          <Link className="btn btn-ghost" to="/admin/dashboard">Back to Dashboard</Link>
        </div>
      </section>

      {!!error && <p className="alert" style={{ color: "#ff8a8a" }}>{error}</p>}

      <section className="dashboard-card">
        <h3>User Messages</h3>
        <div className="admin-message-list">
          {messages.map((item) => (
            <article key={item.id} className={`admin-message-card ${item.isRead ? "is-read" : "is-unread"}`}>
              <div className="admin-message-head">
                <div>
                  <h4>{item.subject}</h4>
                  <p><strong>From:</strong> {item.name}</p>
                  <p><strong>Email:</strong> {item.email}</p>
                  <p><strong>Phone:</strong> {item.phone || "N/A"}</p>
                  <p><strong>Sent At:</strong> {formatDateTime(item.createdAt)}</p>
                </div>
                <span className={`status-pill ${item.isRead ? "active" : "pending"}`}>
                  {item.isRead ? "Read" : "Unread"}
                </span>
              </div>
              <div className="admin-message-body">
                <p>{item.message}</p>
              </div>
              {!item.isRead && (
                <div>
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => handleMarkRead(item.id)}
                    disabled={busyMessageId === item.id}
                  >
                    {busyMessageId === item.id ? "Updating..." : "Mark as Read"}
                  </button>
                </div>
              )}
            </article>
          ))}

          {!messages.length && (
            <div className="detail-item">No contact messages yet.</div>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminMessagesPage;
