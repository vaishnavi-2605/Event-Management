import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchEvent } from "../data/api";
import { eventDateLabel, eventPosterData, eventTimeLabel, isRegistrationClosed, subEventPosterData } from "../data/helpers";

function EventDetailPage() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvent(eventId)
      .then((data) => {
        setEvent(data.event);
        setError("");
      })
      .catch((err) => {
        setEvent(null);
        setError(err.message || "Event not found.");
      });
  }, [eventId]);

  if (error) {
    return (
      <main className="container page">
        <section className="event-detail reveal visible">
          <article className="event-detail-card">
            <h2>Event Not Found</h2>
            <p>{error}</p>
            <Link className="btn" to="/events">
              Back to Events
            </Link>
          </article>
        </section>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="container page">
        <section className="event-detail reveal visible">
          <article className="event-detail-card">
            <p>Loading event...</p>
          </article>
        </section>
      </main>
    );
  }

  const mainRegistrationClosed = isRegistrationClosed({ time: event.time });

  return (
    <main className="container page">
      <section className="event-detail reveal visible">
        <article className="event-detail-card">
          <div className="event-top-grid">
            <img className="event-hero-image" src={eventPosterData(event)} alt={event.title} loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = eventPosterData({ ...event, posterUrl: "" }); }} />

            <div>
              <p className="kicker">{event.department}</p>
              <h1>{event.title}</h1>
              <p>{event.description}</p>

              <div className="detail-grid">
                <div className="detail-item">
                  <strong>Event Type</strong>
                  <br />
                  {event.isTeamEvent && Number(event.teamSize || 1) > 1
                    ? `Team (Max ${event.teamSize})`
                    : "Individual"}
                </div>
                <div className="detail-item">
                  <strong>Registration Fee</strong>
                  <br />
                  {event.fee > 0 ? `INR ${event.fee}` : "Free"}
                </div>
                <div className="detail-item">
                  <strong>Venue</strong>
                  <br />
                  {event.address}
                </div>
                <div className="detail-item">
                  <strong>Date & Reporting Time</strong>
                  <br />
                  {eventDateLabel(event)} | {eventTimeLabel(event)}
                </div>
              </div>

              {!event.subEvents?.length && (
                mainRegistrationClosed ? (
                  <button className="btn" type="button" disabled>
                    Registration Closed
                  </button>
                ) : (
                  <Link className="btn" to={`/register/${event.eventId}`}>
                    Register Main Event
                  </Link>
                )
              )}
            </div>
          </div>

          {!!event.subEvents?.length && (
            <section className="subevents-wrap">
              <h2>Sub-Events</h2>
              <div className="event-grid">
                {event.subEvents.map((sub) => {
                  const subClosed = isRegistrationClosed({ time: sub.time || event.time });
                  return (
                  <article className="event-card" key={sub.subEventId}>
                    <img
                      className="event-thumb"
                      src={subEventPosterData(event, sub)}
                      alt={sub.title}
                      loading="lazy"
                    />
                    <h3>{sub.title}</h3>
                    <p>{sub.description}</p>
                    <p className="event-meta">
                      {sub.isTeamEvent && Number(sub.teamSize || 1) > 1
                        ? `Team (Up to ${sub.teamSize})`
                        : "Individual"}
                    </p>
                    <p className="event-meta">Fee: {sub.fee > 0 ? `INR ${sub.fee}` : "Free"}</p>
                    <p className="event-meta">
                      <strong>Date:</strong> {eventDateLabel({ time: sub.time || event.time })}
                    </p>
                    <p className="event-meta">
                      <strong>Time:</strong> {eventTimeLabel({ time: sub.time || event.time })}
                    </p>
                    <p className="event-meta">
                      <strong>Guide:</strong> {sub.guide || event.guide}
                    </p>
                    {subClosed ? (
                      <button className="btn btn-small" type="button" disabled>
                        Registration Closed
                      </button>
                    ) : (
                      <Link className="btn btn-small" to={`/register/${event.eventId}/${sub.subEventId}`}>
                        Register
                      </Link>
                    )}
                  </article>
                  );
                })}
              </div>
            </section>
          )}
        </article>
      </section>
    </main>
  );
}

export default EventDetailPage;
