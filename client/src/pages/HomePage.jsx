import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { fetchEvents, submitContactMessage } from "../data/api";
import { eventPosterData, eventDateFromTime, eventDateLabel, eventTimeLabel, isEventHappened } from "../data/helpers";

function HomePage() {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [contactAlert, setContactAlert] = useState("");

  useEffect(() => {
    fetchEvents()
      .then((data) => setEvents(data.events || []))
      .catch(() => setEvents([]));
  }, []);

  const filtered = useMemo(() => {
    const all = [...events];
    const upcoming = all.filter((event) => !isEventHappened(event));
    const happened = all.filter((event) => isEventHappened(event));

    if (filter === "upcoming") return upcoming;
    if (filter === "happened") return happened;
    if (filter === "latest") {
      const latest = upcoming.length
        ? upcoming.sort((a, b) => eventDateFromTime(a) - eventDateFromTime(b))
        : happened.sort((a, b) => eventDateFromTime(b) - eventDateFromTime(a));
      return latest.slice(0, 4);
    }
    return all;
  }, [events, filter]);

  async function handleContactSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").replace(/\D/g, "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !subject || !message) {
      setContactAlert("Please fill all fields before sending.");
      return;
    }

    if (phone.length > 10) {
      setContactAlert("Phone number must not exceed 10 digits.");
      return;
    }

    try {
      await submitContactMessage({ name, email, phone, subject, message });
      setContactAlert("Message sent successfully. Our team will contact you soon.");
      form.reset();
    } catch (error) {
      setContactAlert(error.message || "Failed to send message. Please try again.");
    }
  }

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content reveal visible">
            <p className="kicker">Inter-Department Tech Carnival 2026</p>
            <h1>Where Campus Innovators Turn Ideas Into Action</h1>
            <p>
              Explore coding, electronics, civil design, AI challenges and more. Register in minutes and track
              everything from one place.
            </p>
            <div className="hero-actions">
              <Link to="/events" className="btn">
                Explore Events
              </Link>
              <a href="#about" className="btn btn-ghost">
                View Highlights
              </a>
            </div>
          </div>
          <div className="hero-card reveal visible">
            <h3>Why Participate?</h3>
            <p>Compete with top campus talent, build practical projects, and get faculty guidance.</p>
            <Link to="/events" className="btn btn-small">
              Start Registration
            </Link>
          </div>
        </div>
        <div className="orb orb-a" />
        <div className="orb orb-b" />
      </section>

      <section id="about" className="section container reveal visible">
        <h2>About TechFest Nexus</h2>
        <p>Our annual technical festival brings all engineering departments into one competitive and collaborative stage.</p>
        <div className="info-grid">
          <article className="info-card">
            <h3>Multi-Track Challenges</h3>
            <p>CSE, ECE, Mechanical, Civil, Electrical, and AI/DS events curated for practical problem solving.</p>
          </article>
          <article className="info-card">
            <h3>Simple Registration Flow</h3>
            <p>Register solo or as a team, submit payment details, and receive an instant registration ID.</p>
          </article>
          <article className="info-card">
            <h3>Live Participant Dashboard</h3>
            <p>Track event timing, venue updates, and the faculty guide you need to meet on event day.</p>
          </article>
        </div>
        <div className="about-metrics">
          <div>
            <strong>20+</strong>
            <span>Department Events</span>
          </div>
          <div>
            <strong>1500+</strong>
            <span>Participants</span>
          </div>
          <div>
            <strong>35</strong>
            <span>Faculty Guides</span>
          </div>
          <div>
            <strong>6</strong>
            <span>Core Tracks</span>
          </div>
        </div>
      </section>

      <section className="section container reveal visible">
        <h2>Featured Technical Tracks</h2>
        <div className="featured-filters">
          {[
            ["all", "All"],
            ["latest", "Latest"],
            ["upcoming", "Upcoming"],
            ["happened", "Already Happened"]
          ].map(([value, label]) => (
            <button
              key={value}
              className={`filter-btn ${filter === value ? "active" : ""}`}
              type="button"
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="event-grid">
          {filtered.map((event) => {
            const happened = isEventHappened(event);
            return (
              <article className="event-card" key={event.eventId}>
                <img className="event-thumb" src={eventPosterData(event)} alt={event.title} loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = eventPosterData({ ...event, posterUrl: "" }); }} />
                <span className={`event-status ${happened ? "is-happened" : "is-upcoming"}`}>
                  {happened ? "Already Happened" : "Upcoming"}
                </span>
                <h3>{event.title}</h3>
                <p className="event-desc">{event.shortDescription || event.description}</p>
                <p className="event-meta">{event.department}</p>
                <p className="event-meta"><strong>Date:</strong> {eventDateLabel(event)}</p>
                <p className="event-meta"><strong>Time:</strong> {eventTimeLabel(event)}</p>
                <Link className="btn btn-small" to={`/events/${event.eventId}`}>
                  Explore
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section alt-section reveal visible">
        <div className="container">
          <h2>Ready to Join the Competition?</h2>
          <p>Pick your event, register in one flow, and download your personalized event pass instantly.</p>
          <Link to="/events" className="btn">
            Go to Events
          </Link>
        </div>
      </section>

      <section id="contact" className="section container reveal visible">
        <h2>Contact Us</h2>
        <div className="contact-shell">
          <div className="contact-info-stack">
            <div className="contact-card">
              <h3>Get In Touch</h3>
              <p>
                <strong>Email:</strong> techfest@college.edu
              </p>
              <p>
                <strong>Phone:</strong> +91 98765 43210
              </p>
              <p>
                <strong>Location:</strong> ABC College of Engineering, Innovation Block
              </p>
            </div>
            <div className="contact-card">
              <h3>Coordinator Desk</h3>
              <p>For registration help, event updates, or payment issues, contact the fest support team.</p>
            </div>
          </div>
          <form className="contact-form-card" onSubmit={handleContactSubmit}>
            <h3>Send Us a Message</h3>
            <label>
              Name
              <input name="name" type="text" placeholder="Your name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" placeholder="Your email" required />
            </label>
            <label>
              Phone (optional)
              <input
                name="phone"
                type="tel"
                placeholder="Your phone number (optional)"
                inputMode="numeric"
                maxLength={10}
                onChange={(e) => {
                  e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "").slice(0, 10);
                }}
              />
            </label>
            <label>
              Subject
              <select name="subject" required defaultValue="">
                <option value="" disabled>Select subject</option>
                <option value="Event Registration Help">Event Registration Help</option>
                <option value="Payment Issue">Payment Issue</option>
                <option value="Pass / Certificate Query">Pass / Certificate Query</option>
                <option value="Event Schedule / Venue">Event Schedule / Venue</option>
                <option value="Coordinator Contact Request">Coordinator Contact Request</option>
                <option value="Technical Website Issue">Technical Website Issue</option>
                <option value="Sponsorship / Collaboration">Sponsorship / Collaboration</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </label>
            <label>
              Message
              <textarea name="message" placeholder="Write your message here..." required />
            </label>
            <button className="btn" type="submit">
              Send Message
            </button>
            <p className="alert">{contactAlert}</p>
          </form>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
