import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteCoordinator, fetchAdminCoordinatorDetail, updateAdminEventStatus } from "../data/api";
import { getAuth } from "../data/auth";

function AdminCoordinatorDetailPage() {
  const navigate = useNavigate();
  const { coordinatorId } = useParams();
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [busyEventId, setBusyEventId] = useState("");

  async function loadDetail() {
    const data = await fetchAdminCoordinatorDetail(coordinatorId);
    setDetail(data);
  }

  useEffect(() => {
    const auth = getAuth();
    if (!auth?.token || !["admin", "super_admin"].includes(auth?.user?.role)) {
      navigate("/coordinator/auth");
      return;
    }

    loadDetail()
      .catch((err) => setError(err.message || "Failed to load coordinator detail."));
  }, [coordinatorId]);

  async function handleApprove(eventMongoId) {
    try {
      setBusyEventId(eventMongoId);
      setError("");
      await updateAdminEventStatus(eventMongoId, "active");
      await loadDetail();
    } catch (err) {
      setError(err.message || "Failed to approve event.");
    } finally {
      setBusyEventId("");
    }
  }

  async function handleDeleteCoordinator() {
    if (!confirm("Delete this coordinator? This action will disable coordinator access.")) return;
    try {
      setError("");
      await deleteCoordinator(coordinatorId);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Failed to delete coordinator.");
    }
  }

  return (
    <main className="container page">
      <section className="back-row">
        <Link className="btn btn-ghost btn-small" to="/admin/dashboard">Back to Admin Dashboard</Link>
      </section>

      {!!error && <p className="alert" style={{ color: "#ff8a8a" }}>{error}</p>}

      {detail?.coordinator && (
        <section className="dashboard-card" style={{ marginTop: 14 }}>
          <h3>Coordinator Profile</h3>
          <div className="detail-item coordinator-detail-card">
            <div className="coordinator-detail-text">
              <p><strong>Name:</strong> {detail.coordinator.name}</p>
              <p><strong>Phone:</strong> {detail.coordinator.phone}</p>
              <p><strong>Email:</strong> {detail.coordinator.email}</p>
              <p><strong>Department:</strong> {detail.coordinator.department}</p>
              <p><strong>Events Handled:</strong> {detail.coordinator.events.map((e) => e.title).join(", ") || "None"}</p>
            </div>
            <div className="coordinator-detail-photo">
              {detail.coordinator.photoUrl ? (
                <img className="admin-profile-photo" src={detail.coordinator.photoUrl} alt={detail.coordinator.name} />
              ) : (
                <p>No coordinator photo.</p>
              )}
            </div>
          </div>

          <div className="coordinator-detail-actions">
            <button className="btn" type="button" onClick={handleDeleteCoordinator}>
              Delete Coordinator
            </button>
          </div>

          <h3>Coordinator Events</h3>
          <div className="admin-event-list">
            {(detail.coordinator.events || []).map((event) => (
              <article className="admin-event-card" key={event.id}>
                <div className="admin-event-poster-wrap">
                  {event.posterUrl ? (
                    <img className="admin-event-poster" src={event.posterUrl} alt={event.title} />
                  ) : (
                    <div className="admin-event-no-poster">No poster</div>
                  )}
                </div>
                <div className="admin-event-info">
                  <h4>{event.title}</h4>
                  <p>{event.description}</p>
                  <p><strong>Department:</strong> {event.department || "N/A"}</p>
                  <p><strong>Time:</strong> {event.time || "N/A"}</p>
                  <p><strong>Address:</strong> {event.address || "N/A"}</p>
                  <p><strong>Fee:</strong> INR {event.fee || 0}</p>
                  <span className={`status-pill ${event.status === "pending" ? "pending" : "active"}`}>
                    {event.status === "pending" ? "Pending Approval" : "Active"}
                  </span>
                  {event.status === "pending" && (
                    <div style={{ marginTop: 10 }}>
                      <button
                        type="button"
                        className="btn btn-small"
                        onClick={() => handleApprove(event.id)}
                        disabled={busyEventId === event.id}
                      >
                        {busyEventId === event.id ? "Approving..." : "Approve Event"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
            {!(detail.coordinator.events || []).length && (
              <div className="detail-item">No events created by this coordinator yet.</div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default AdminCoordinatorDetailPage;
