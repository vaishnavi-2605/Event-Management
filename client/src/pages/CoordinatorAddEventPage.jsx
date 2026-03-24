import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addCoordinatorEvent } from "../data/api";
import { getAuth } from "../data/auth";

function CoordinatorAddEventPage() {
  const navigate = useNavigate();
  const [alert, setAlert] = useState("");
  const [loading, setLoading] = useState(false);
  const [posterFile, setPosterFile] = useState(null);
  const [paymentQrFile, setPaymentQrFile] = useState(null);
  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    description: "",
    fee: 0,
    teamSize: 1,
    isTeamEvent: true,
    eventDate: "",
    time: "",
    address: "",
    rulesText: ""
  });

  function toEventId(title) {
    return String(title || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  useEffect(() => {
    const auth = getAuth();
    if (!auth?.token || auth?.user?.role !== "coordinator") {
      navigate("/coordinator/auth");
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      setAlert("");
      const generatedEventId = toEventId(form.title);
      if (!generatedEventId) {
        setAlert("Please enter a valid event title.");
        return;
      }
      const normalizedTeamSize = Math.max(1, Number(form.teamSize || 1));
      const derivedIsTeamEvent = normalizedTeamSize > 1;
      if (!form.eventDate) {
        setAlert("Please select event date.");
        return;
      }
      if (Number(form.fee || 0) > 0 && !paymentQrFile) {
        setAlert("Please upload payment QR for paid events.");
        return;
      }

      const fullTimeText = form.time ? `${form.eventDate} | ${form.time}` : form.eventDate;

      const fd = new FormData();
      fd.append("eventId", generatedEventId);
      fd.append("title", form.title);
      fd.append("shortDescription", form.shortDescription);
      fd.append("description", form.description);
      fd.append("fee", String(Number(form.fee || 0)));
      fd.append("teamSize", String(normalizedTeamSize));
      fd.append("isTeamEvent", String(derivedIsTeamEvent));
      fd.append("time", fullTimeText);
      fd.append("address", form.address || "");
      if (posterFile) fd.append("poster", posterFile);
      if (paymentQrFile) fd.append("paymentQr", paymentQrFile);

      const rules = String(form.rulesText || "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      fd.append("rules", JSON.stringify(rules));

      await addCoordinatorEvent(fd);
      navigate("/coordinator/dashboard");
    } catch (err) {
      setAlert(err.message || "Failed to add event.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container page">
      <section className="back-row">
        <Link className="btn btn-ghost btn-small" to="/coordinator/dashboard">Back to Dashboard</Link>
      </section>
      <section className="form-wrap reveal visible">
        <form className="event-form" onSubmit={handleSubmit}>
          <p className="kicker">Coordinator Panel</p>
          <h1>Add New Event</h1>
          <label>Title<input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} /></label>
          <label>One-line Description<input required value={form.shortDescription} onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))} placeholder="Short summary for event cards" /></label>
          <label>Description<textarea required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} /></label>
          <label>Poster Upload<input type="file" accept="image/*" onChange={(e) => setPosterFile(e.target.files?.[0] || null)} /></label>
          <label>Payment QR Upload<input type="file" accept="image/*" onChange={(e) => setPaymentQrFile(e.target.files?.[0] || null)} /></label>
          <label>Fee<input type="number" value={form.fee} onChange={(e) => setForm((p) => ({ ...p, fee: e.target.value }))} /></label>
          <label>Team Size<input type="number" value={form.teamSize} onChange={(e) => setForm((p) => ({ ...p, teamSize: e.target.value }))} /></label>
          <label>Event Date<input type="date" required value={form.eventDate} onChange={(e) => setForm((p) => ({ ...p, eventDate: e.target.value }))} /></label>
          <label>Reporting Time<input value={form.time} placeholder="10:00 AM" onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))} /></label>
          <label>Address<input value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} /></label>
          <label>Rules (one per line)<textarea value={form.rulesText} onChange={(e) => setForm((p) => ({ ...p, rulesText: e.target.value }))} /></label>
          <button className="btn" type="submit" disabled={loading}>{loading ? "Adding..." : "Add Event"}</button>
          {!!alert && <p className="alert" style={{ color: "#ff8a8a" }}>{alert}</p>}
        </form>
      </section>
    </main>
  );
}

export default CoordinatorAddEventPage;
