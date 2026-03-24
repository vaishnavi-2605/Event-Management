import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { fetchEvents } from "../data/api";
import { eventDateLabel, eventPosterData, eventTimeLabel } from "../data/helpers";

function EventsPage() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchEvents()
      .then((data) => setEvents(data.events || []))
      .catch(() => setEvents([]));
  }, []);

  const selectedDept = searchParams.get("dept");

  const groupedEvents = useMemo(() => {
    const grouped = events.reduce((acc, event) => {
      if (!acc[event.department]) acc[event.department] = [];
      acc[event.department].push(event);
      return acc;
    }, {});

    return Object.entries(grouped).filter(([department]) => (selectedDept ? department === selectedDept : true));
  }, [events, selectedDept]);

  const departmentCount = useMemo(() => new Set(events.map((event) => event.department)).size, [events]);

  return (
    <main className="container page">
      <section className="events-hero reveal visible">
        <div className="events-hero-copy">
          <p className="kicker">Department-Wise Technical Competitions</p>
          <h1>Event Arena</h1>
          <p>Discover each challenge, review details, and register with one click.</p>
        </div>
        <div className="events-hero-strip">
          <div>
            <strong>{events.length}</strong>
            <span>Live Events</span>
          </div>
          <div>
            <strong>{departmentCount}</strong>
            <span>Departments</span>
          </div>
          <div>
            <strong>Team + Solo</strong>
            <span>Participation Modes</span>
          </div>
        </div>
      </section>

      <section className="department-section reveal visible">
        {groupedEvents.map(([department, departmentEvents]) => (
          <section className="department-block" key={department}>
            <h2>{department}</h2>
            <div className="event-grid">
              {departmentEvents.map((event) => (
                <article className="event-card" key={event.eventId}>
                  <img className="event-thumb" src={eventPosterData(event)} alt={event.title} loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = eventPosterData({ ...event, posterUrl: "" }); }} />
                  <h3>{event.title}</h3>
                  <p className="event-desc">{event.shortDescription || event.description}</p>
                  {!!event.subEvents?.length && (
                    <p className="event-meta">
                      <strong>Sub-events:</strong> {event.subEvents.length}
                    </p>
                  )}
                  <p className="event-meta">
                    {event.isTeamEvent && Number(event.teamSize || 1) > 1
                      ? `Team Event (Up to ${event.teamSize})`
                      : "Individual Event"}
                  </p>
                  <p className="event-meta">Fee: {event.fee > 0 ? `INR ${event.fee}` : "Free"}</p>
                  <p className="event-meta"><strong>Date:</strong> {eventDateLabel(event)}</p>
                  <p className="event-meta"><strong>Time:</strong> {eventTimeLabel(event)}</p>
                  <Link className="btn btn-small" to={`/events/${event.eventId}`}>
                    Explore
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ))}
      </section>
    </main>
  );
}

export default EventsPage;
