import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchCoordinatorMe,
  fetchCoordinatorParticipants
} from "../data/api";
import { clearAuth, getAuth } from "../data/auth";

function CoordinatorDashboardPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [participantQuery, setParticipantQuery] = useState("");
  const [activeParticipantQuery, setActiveParticipantQuery] = useState("");
  const [alert, setAlert] = useState("");

  async function load() {
    const me = await fetchCoordinatorMe();
    setProfile(me.coordinator);
    setEvents(me.events || []);

    const p = await fetchCoordinatorParticipants();
    setParticipants(p.participants || []);
  }

  useEffect(() => {
    const auth = getAuth();
    if (!auth?.token || auth?.user?.role !== "coordinator") {
      navigate("/coordinator/auth");
      return;
    }

    load().catch((err) => setAlert(err.message || "Failed to load coordinator dashboard."));
  }, []);

  function searchParticipants(e) {
    e.preventDefault();
    setActiveParticipantQuery(participantQuery.trim().toLowerCase());
  }

  function jumpToProfile() {
    navigate("/coordinator/profile/edit");
  }

  function jumpToEvent() {
    navigate("/coordinator/events/new");
  }

  const filteredParticipants = participants.filter((p) => {
    if (!activeParticipantQuery) return true;
    const bucket = [
      p.registrationId,
      p.fullName,
      p.phone,
      p.email,
      p.studentDepartment,
      p.eventName
    ]
      .map((x) => String(x || "").toLowerCase())
      .join(" ");
    return bucket.includes(activeParticipantQuery);
  });

  return (
    <main className="container page">
      <section className="dashboard-hero reveal visible">
        <div>
          <p className="kicker">Coordinator Panel</p>
          <h1>My Dashboard</h1>
          <p>Manage profile, add new events, and view participants for your events.</p>
        </div>
        <div className="dashboard-actions">
          <button className="btn btn-ghost" type="button" onClick={() => { clearAuth(); navigate("/"); }}>
            Logout
          </button>
        </div>
      </section>

      {profile && (
        <section className="dashboard-card coordinator-summary reveal visible">
          <div className="coordinator-summary-info">
            <h3>Basic Information</h3>
            <p><strong>Name:</strong> {profile.name || "N/A"}</p>
            <p><strong>Username:</strong> {profile.username || "N/A"}</p>
            <p><strong>Email:</strong> {profile.email || "N/A"}</p>
            <p><strong>Phone:</strong> {profile.phone || "N/A"}</p>
            <p><strong>Department:</strong> {profile.department || "N/A"}</p>
            <p><strong>Total Events:</strong> {events.length}</p>
            <p><strong>Total Participants:</strong> {participants.length}</p>
            <div className="coordinator-summary-actions">
              <button type="button" className="btn" onClick={jumpToEvent}>Add Event</button>
              <button type="button" className="btn btn-ghost" onClick={jumpToProfile}>Update Profile</button>
            </div>
          </div>
          <div className="coordinator-summary-photo-col">
            {profile.photoUrl ? (
              <img className="coordinator-summary-photo" src={profile.photoUrl} alt={profile.name || "Coordinator"} />
            ) : (
              <div className="coordinator-summary-placeholder">
                {String(profile.name || "C").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </section>
      )}

      {!!alert && <p className="alert">{alert}</p>}

      <section className="dashboard-grid reveal visible">
      </section>

      <section className="dashboard-card" style={{ marginTop: 14 }}>
        <h3>My Events</h3>
        <div className="admin-event-list">
          {events.map((event) => (
            <article className="admin-event-card" key={event._id || event.eventId}>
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
                <p><strong>Event ID:</strong> {event.eventId}</p>
                <p><strong>Fee:</strong> INR {event.fee || 0}</p>
                <span className={`status-pill ${event.status === "pending" ? "pending" : "active"}`}>
                  {event.status === "pending" ? "Pending Admin Approval" : "Active"}
                </span>
                <p className="muted-note" style={{ marginTop: 8 }}>
                  {event.status === "pending"
                    ? "Waiting for admin verification. Event will appear on website after approval."
                    : "Approved by admin. This event is now visible on the website."}
                </p>
              </div>
            </article>
          ))}
          {!events.length && (
            <div className="detail-item">No events added yet. Click Add Event to create your first event.</div>
          )}
        </div>
      </section>

      <section className="dashboard-card" style={{ marginTop: 14 }}>
        <div className="participants-head">
          <h3>Participants</h3>
          <form className="participants-search" onSubmit={searchParticipants}>
            <div className="search-inline">
              <input
                value={participantQuery}
                onChange={(e) => setParticipantQuery(e.target.value)}
                placeholder="Search by Name, ID, phone, email, event"
              />
              <button className="btn" type="submit">Search</button>
            </div>
          </form>
        </div>
        {activeParticipantQuery && (
          <p className="muted-note">Showing results for: "{activeParticipantQuery}"</p>
        )}
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Phone</th><th>Email</th><th>Department</th><th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {filteredParticipants.map((p) => (
                <tr key={p.registrationId}>
                  <td>{p.registrationId}</td>
                  <td>{p.fullName}</td>
                  <td>{p.phone}</td>
                  <td>{p.email}</td>
                  <td>{p.studentDepartment}</td>
                  <td>{p.paymentRef}</td>
                </tr>
              ))}
              {!filteredParticipants.length && (
                <tr>
                  <td colSpan={6}>No participants found for this search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default CoordinatorDashboardPage;
