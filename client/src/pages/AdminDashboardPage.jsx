import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchAdminCoordinators, fetchAdminUnreadMessageCount } from "../data/api";
import { clearAuth, getAuth } from "../data/auth";

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [coordinators, setCoordinators] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");

  async function loadCoordinators() {
    const data = await fetchAdminCoordinators();
    setCoordinators(data.coordinators || []);
  }

  async function loadUnreadCount() {
    const data = await fetchAdminUnreadMessageCount();
    setUnreadCount(Number(data.unreadCount || 0));
  }

  useEffect(() => {
    const auth = getAuth();
    if (!auth?.token || !["admin", "super_admin"].includes(auth?.user?.role)) {
      navigate("/coordinator/auth");
      return;
    }

    Promise.all([loadCoordinators(), loadUnreadCount()]).catch((err) => {
      setError(err.message || "Failed to load admin dashboard.");
    });
  }, []);

  return (
    <main className="container page">
      <section className="dashboard-hero reveal visible">
        <div>
          <p className="kicker">Admin Panel</p>
          <h1>Coordinator Dashboard</h1>
          <p>View coordinator profiles and approve coordinator events before they appear on the public website.</p>
        </div>
        <div className="dashboard-actions">
          <button className="btn btn-ghost admin-notify-btn" type="button" onClick={() => navigate("/admin/messages")}>
            Notifications
            {unreadCount > 0 && <span className="notify-dot" aria-label={`${unreadCount} unread messages`} />}
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => { clearAuth(); navigate("/"); }}>
            Logout
          </button>
        </div>
      </section>

      {!!error && <p className="alert" style={{ color: "#ff8a8a" }}>{error}</p>}

      <section className="dashboard-card">
        <h3>Coordinators</h3>
        <div className="coordinator-card-grid">
          {coordinators.map((row) => (
            <Link key={row.id} className="coordinator-admin-card" to={`/admin/coordinators/${row.id}`}>
              <div className="coordinator-admin-head">
                {row.photoUrl ? (
                  <img src={row.photoUrl} alt={row.name} className="coordinator-admin-photo" />
                ) : (
                  <div className="coordinator-admin-photo placeholder">
                    {String(row.name || "C").charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h4>{row.name}</h4>
                  <p>{row.department}</p>
                </div>
              </div>
              <div className="coordinator-admin-meta">
                <span>Participants: {row.participantCount || 0}</span>
                <span>Events: {row.totalEvents || 0}</span>
              </div>
              <span className={`status-pill ${row.status === "pending" ? "pending" : "active"}`}>
                {row.status === "pending" ? `Pending (${row.pendingCount || 0})` : "Active"}
              </span>
            </Link>
          ))}
          {!coordinators.length && (
            <div className="detail-item">No coordinators found.</div>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminDashboardPage;
