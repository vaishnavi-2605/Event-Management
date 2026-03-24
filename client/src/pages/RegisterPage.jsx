import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { createRegistration, fetchEvent, fetchEvents } from "../data/api";
import { DEPARTMENT_OPTIONS } from "../data/departments";
import {
  UPI_ID,
  eventPosterData,
  generateRegistrationId,
  isRegistrationClosed,
  openPrintPassWindow,
  registrationCloseDate,
  subEventPosterData
} from "../data/helpers";

function makeDummyQrDataUrl(seedText) {
  const size = 29;
  const module = 7;
  const margin = 4;
  const canvas = (size + margin * 2) * module;
  const reserved = new Set();
  const on = new Set();

  function key(x, y) {
    return `${x}:${y}`;
  }

  function setModule(x, y, value = true) {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const k = key(x, y);
    reserved.add(k);
    if (value) on.add(k);
    else on.delete(k);
  }

  function placeFinder(x0, y0) {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const outer = x === 0 || y === 0 || x === 6 || y === 6;
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        setModule(x0 + x, y0 + y, outer || inner);
      }
    }
    for (let y = -1; y <= 7; y += 1) {
      for (let x = -1; x <= 7; x += 1) {
        if (x >= 0 && x <= 6 && y >= 0 && y <= 6) continue;
        setModule(x0 + x, y0 + y, false);
      }
    }
  }

  placeFinder(0, 0);
  placeFinder(size - 7, 0);
  placeFinder(0, size - 7);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    setModule(i, 6, i % 2 === 0);
    setModule(6, i, i % 2 === 0);
  }

  // Pseudo-random fill for remaining modules.
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const k = key(x, y);
      if (reserved.has(k)) continue;
      const v = ((x * 17 + y * 13 + hash) ^ (x * y + hash)) & 1;
      if (v === 1) on.add(k);
    }
  }

  const rects = [];
  on.forEach((k) => {
    const [x, y] = k.split(":").map(Number);
    rects.push(
      `<rect x="${(x + margin) * module}" y="${(y + margin) * module}" width="${module}" height="${module}" fill="#000"/>`
    );
  });

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${canvas}" height="${canvas}" viewBox="0 0 ${canvas} ${canvas}">
      <rect width="${canvas}" height="${canvas}" fill="#fff"/>
      ${rects.join("")}
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DUMMY_PAYMENT_QR = makeDummyQrDataUrl("TECHFEST-PAYMENT-QR");

function RegisterPage() {
  const { eventId, subEventId } = useParams();
  const [event, setEvent] = useState(null);
  const [participantDepartments, setParticipantDepartments] = useState([]);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", text: "" });
  const [savedRegistration, setSavedRegistration] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const [form, setForm] = useState({
    fullName: "",
    studentDepartment: "",
    studentYear: "",
    phone: "",
    email: "",
    teamCount: "",
    teamMemberNames: [],
    paymentRef: "",
    confirmCheck: false
  });

  useEffect(() => {
    fetchEvent(eventId)
      .then((data) => {
        setEvent(data.event);
        setForm((prev) => ({ ...prev, studentDepartment: data.event.department }));
      })
      .catch(() => setEvent(null));

    fetchEvents()
      .then((data) => {
        const departments = [...new Set([
          ...DEPARTMENT_OPTIONS,
          ...(data.events || []).map((item) => item.department).filter(Boolean)
        ])].sort();
        setParticipantDepartments(departments);
      })
      .catch(() => setParticipantDepartments(DEPARTMENT_OPTIONS));
  }, [eventId]);

  const selectedSubEvent = useMemo(() => {
    if (!event || !subEventId) return null;
    return (event.subEvents || []).find((sub) => sub.subEventId === subEventId) || null;
  }, [event, subEventId]);

  const activeEvent = useMemo(() => {
    if (!event) return null;
    if (!selectedSubEvent) {
      return {
        ...event,
        registerTitle: event.title,
        resolvedTime: event.time,
        resolvedAddress: event.address,
        resolvedGuide: event.guide,
        resolvedGuidePhone: event.guidePhone || "N/A",
        resolvedPaymentQr: event.paymentQrUrl || "",
        resolvedRules: event.rules || [],
        subEventId: "",
        subEventName: ""
      };
    }

    return {
      ...selectedSubEvent,
      eventId: event.eventId,
      department: event.department,
      registerTitle: `${event.title} - ${selectedSubEvent.title}`,
      resolvedTime: selectedSubEvent.time || event.time,
      resolvedAddress: selectedSubEvent.address || event.address,
      resolvedGuide: selectedSubEvent.guide || event.guide,
      resolvedGuidePhone: selectedSubEvent.guidePhone || event.guidePhone || "N/A",
      resolvedPaymentQr: selectedSubEvent.paymentQrUrl || event.paymentQrUrl || "",
      resolvedRules: selectedSubEvent.rules?.length ? selectedSubEvent.rules : event.rules || [],
      subEventId: selectedSubEvent.subEventId,
      subEventName: selectedSubEvent.title,
      parentEventName: event.title
    };
  }, [event, selectedSubEvent]);

  const isPaidEvent = useMemo(() => (activeEvent ? activeEvent.fee > 0 : false), [activeEvent]);
  const isTeamParticipation = useMemo(
    () => Boolean(activeEvent && activeEvent.isTeamEvent && Number(activeEvent.teamSize || 1) > 1),
    [activeEvent]
  );
  const registerPoster = useMemo(() => {
    if (!event || !activeEvent) return "";
    return activeEvent.subEventId ? subEventPosterData(event, activeEvent) : eventPosterData(event);
  }, [event, activeEvent]);

  const registrationClosed = useMemo(() => {
    if (!activeEvent) return false;
    return isRegistrationClosed({ time: activeEvent.resolvedTime || event?.time });
  }, [activeEvent, event]);

  const closeDateText = useMemo(() => {
    if (!activeEvent) return "";
    const closeDate = registrationCloseDate({ time: activeEvent.resolvedTime || event?.time });
    if (!closeDate) return "";
    return closeDate.toLocaleDateString();
  }, [activeEvent, event]);

  function updateDetailField(key, value) {
    setVerified(false);
    setAlert({ type: "", text: "" });
    setCurrentStep(1);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updatePaymentField(key, value) {
    setAlert({ type: "", text: "" });
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateTeamCount(count) {
    const safeCount = Number(count || 0);
    setVerified(false);
    setCurrentStep(1);
    setForm((prev) => ({
      ...prev,
      teamCount: count,
      teamMemberNames: Array.from({ length: safeCount }, (_, idx) => prev.teamMemberNames[idx] || "")
    }));
  }

  function updateTeamMember(index, value) {
    setVerified(false);
    setCurrentStep(1);
    setForm((prev) => {
      const copy = [...prev.teamMemberNames];
      copy[index] = value;
      return { ...prev, teamMemberNames: copy };
    });
  }

  function validateStepOne() {
    if (!activeEvent) return "Event not loaded.";
    if (registrationClosed) return "Registration is closed for this event.";

    if (!form.fullName || !form.phone || !form.email || !form.studentDepartment || !form.studentYear) {
      return "Please fill all participant details.";
    }
    if (form.fullName.trim().split(/\s+/).filter(Boolean).length < 2) {
      return "Please enter your full name (first and last name).";
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      return "Phone number must be 10 digits.";
    }

    if (isTeamParticipation) {
      const count = Number(form.teamCount || 0);
      if (!count) return "Please select number of team members.";
      if (count > activeEvent.teamSize - 1) {
        return `Maximum additional team members allowed is ${activeEvent.teamSize - 1}.`;
      }

      const nonEmpty = form.teamMemberNames.map((name) => name.trim()).filter(Boolean);
      if (nonEmpty.length !== count) return "Please fill all team member names one by one.";
    }

    return "";
  }

  function validateStepTwo() {
    if (registrationClosed) return "Registration is closed for this event.";
    if (!verified) return "Please complete and verify participant details first.";
    if (isPaidEvent && !form.paymentRef.trim()) return "Please enter payment reference/UTR.";
    if (!form.confirmCheck) return "Please confirm that your details are correct.";
    return "";
  }

  function handleDetailsContinue() {
    const error = validateStepOne();
    if (error) {
      setAlert({ type: "error", text: error });
      return;
    }

    setVerified(true);
    setCurrentStep(2);
    setAlert({ type: "success", text: "Details verified. You can complete payment now." });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!activeEvent || !event) return;
    if (registrationClosed) {
      setAlert({ type: "error", text: "Registration is closed for this event." });
      return;
    }

    const stepOneError = validateStepOne();
    if (stepOneError) {
      setCurrentStep(1);
      return setAlert({ type: "error", text: stepOneError });
    }

    const stepTwoError = validateStepTwo();
    if (stepTwoError) {
      setCurrentStep(2);
      return setAlert({ type: "error", text: stepTwoError });
    }

    const registration = {
      registrationId: generateRegistrationId(event),
      fullName: form.fullName.trim(),
      studentDepartment: form.studentDepartment.trim(),
      studentYear: form.studentYear.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      paymentRef: isPaidEvent ? form.paymentRef.trim() : "Not Required",
      teamMembers: isTeamParticipation ? form.teamMemberNames.map((x) => x.trim()).filter(Boolean).join(", ") : "N/A",
      eventId: event.eventId,
      eventName: activeEvent.registerTitle,
      subEventId: activeEvent.subEventId || "",
      subEventName: activeEvent.subEventName || "",
      department: event.department,
      address: activeEvent.resolvedAddress,
      time: activeEvent.resolvedTime,
      guide: activeEvent.resolvedGuide,
      guidePhone: activeEvent.resolvedGuidePhone
    };

    try {
      setLoading(true);
      await createRegistration(registration);
      localStorage.setItem("techfestLatestRegId", registration.registrationId);
      setSavedRegistration(registration);
      setCurrentStep(3);
      setAlert({ type: "success", text: `Registered successfully. Your ID is ${registration.registrationId}.` });
    } catch (error) {
      setAlert({ type: "error", text: error.message || "Registration failed." });
    } finally {
      setLoading(false);
    }
  }

  function goToStep(step) {
    if (step === 1) {
      setCurrentStep(1);
      return;
    }
    if (step === 2) {
      setCurrentStep(2);
      return;
    }
    if (step === 3 && savedRegistration) {
      setCurrentStep(3);
    }
  }

  if (!event || !activeEvent) {
    return (
      <main className="container page">
        <section className="register-shell">
          <section className="register-panel reveal visible">
            <h1>Event Registration</h1>
            <p>Event not found. Please select an event from the events page.</p>
            <Link to="/events" className="btn">
              Back to Events
            </Link>
          </section>
        </section>
      </main>
    );
  }

  if (registrationClosed) {
    return (
      <main className="container page">
        <section className="register-shell">
          <section className="register-panel reveal visible">
            <p className="kicker">Registration Closed</p>
            <h1>{activeEvent.registerTitle}</h1>
            <p>Registration closes 1 day before the event date.</p>
            <p className="event-meta">
              <strong>Last registration date:</strong> {closeDateText || "Closed"}
            </p>
            <div className="form-actions">
              <Link className="btn" to={`/events/${event.eventId}`}>Back to Event</Link>
            </div>
          </section>
        </section>
      </main>
    );
  }

  return (
    <main className="container page">
      <section className="register-shell">
        <section className="register-panel reveal visible">
          <p className="kicker">Participant Entry Desk</p>
          <h1>{activeEvent.registerTitle} Registration</h1>
          <p>Complete your details, proceed to payment, and instantly unlock your event pass.</p>
          <div className="event-top-grid">
            <img className="event-hero-image" src={registerPoster} alt={activeEvent.registerTitle} loading="lazy" />
            <div>
              <div className="detail-grid">
                <div className="detail-item">
                  <strong>Event Type</strong>
                  <br />
                  {isTeamParticipation ? `Team (Max ${activeEvent.teamSize})` : "Individual"}
                </div>
                <div className="detail-item">
                  <strong>Registration Fee</strong>
                  <br />
                  {isPaidEvent ? `INR ${activeEvent.fee}` : "Free"}
                </div>
                <div className="detail-item">
                  <strong>Venue</strong>
                  <br />
                  {activeEvent.resolvedAddress}
                </div>
                <div className="detail-item">
                  <strong>Reporting Time</strong>
                  <br />
                  {activeEvent.resolvedTime}
                </div>
              </div>
            </div>
          </div>
          <div className="register-top-grid">
            <div className="register-steps">
              <h3>Checklist</h3>
              <ul>
                <li>Use your active phone and email</li>
                <li>For team events, add members clearly</li>
                <li>Keep payment reference ready</li>
                <li>After submit, download and print your pass</li>
                <li>Download your pass after registration. Entry without pass is not allowed.</li>
              </ul>
            </div>
            <div className="register-steps">
              <h3>Event Rules</h3>
              <ul>
                {(activeEvent.resolvedRules?.length
                  ? [...activeEvent.resolvedRules, "Download your pass after registration. Entry without pass is not allowed."]
                  : ["Carry valid college ID card.", "Follow coordinator instructions during event."]).map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="form-wrap reveal visible">
          <form className="event-form" onSubmit={handleSubmit}>
            <div className="badge">{event.department}</div>
            <p>
              <strong>Event:</strong> {activeEvent.registerTitle}
            </p>
            <p>
              <strong>Fee:</strong> {isPaidEvent ? `INR ${activeEvent.fee}` : "No Payment Required"}
            </p>

            <div className="reg-stepper" role="tablist" aria-label="Registration steps">
              <button
                type="button"
                className={`reg-step-tab ${currentStep === 1 ? "active" : ""}`}
                onClick={() => goToStep(1)}
              >
                Enter Details
              </button>
              <button
                type="button"
                className={`reg-step-tab ${currentStep === 2 ? "active" : ""} ${verified ? "enabled" : ""}`}
                onClick={() => goToStep(2)}
              >
                Payment
              </button>
              <button
                type="button"
                className={`reg-step-tab ${currentStep === 3 ? "active" : ""} ${savedRegistration ? "enabled" : ""}`}
                onClick={() => goToStep(3)}
                disabled={!savedRegistration}
              >
                Pass
              </button>
            </div>

            <div className="reg-stage-viewport">
              <div className="reg-stage-track" style={{ transform: `translateX(-${(currentStep - 1) * 100}%)` }}>
                <section className="reg-stage" aria-hidden={currentStep !== 1}>
                  <h3>Participant Details</h3>
                  <label>
                    Full Name
                    <input value={form.fullName} onChange={(e) => updateDetailField("fullName", e.target.value)} required />
                  </label>
                  <label>
                    Your Department
                    <select
                      value={form.studentDepartment}
                      onChange={(e) => updateDetailField("studentDepartment", e.target.value)}
                      required
                    >
                      <option value="">Select your department</option>
                      {participantDepartments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Year
                    <select
                      value={form.studentYear}
                      onChange={(e) => updateDetailField("studentYear", e.target.value)}
                      required
                    >
                      <option value="">Select your year</option>
                      <option value="First Year">First Year</option>
                      <option value="Second Year">Second Year</option>
                      <option value="Third Year">Third Year</option>
                      <option value="Final Year">Final Year</option>
                      <option value="Postgraduate">Postgraduate</option>
                    </select>
                  </label>
                  <label>
                    Phone Number
                    <input
                      value={form.phone}
                      onChange={(e) => updateDetailField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      required
                    />
                  </label>
                  <label>
                    Email
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateDetailField("email", e.target.value)}
                      required
                    />
                  </label>

                  {isTeamParticipation && (
                    <>
                      <label>
                        Number of Team Members (excluding you)
                        <select value={form.teamCount} onChange={(e) => updateTeamCount(e.target.value)} required>
                          <option value="">Select count</option>
                          {Array.from({ length: Math.max(activeEvent.teamSize - 1, 1) }, (_, i) => i + 1).map((count) => (
                            <option key={count} value={count}>
                              {count}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="team-member-list">
                        <div className="team-member-grid">
                          {form.teamMemberNames.map((name, idx) => (
                            <label key={idx}>
                              Team Member {idx + 1} Name
                              <input
                                value={name}
                                onChange={(e) => updateTeamMember(idx, e.target.value)}
                                placeholder={`Member ${idx + 1} full name`}
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="form-actions">
                    <button className="btn" type="button" onClick={handleDetailsContinue} disabled={!!savedRegistration}>
                      Continue to Payment
                    </button>
                  </div>
                </section>

                <section className="reg-stage" aria-hidden={currentStep !== 2}>
                  <h3>{isPaidEvent ? "Payment Confirmation" : "Final Confirmation"}</h3>
                  {!verified && (
                    <p className="muted-note">
                      Complete and verify details first, then finish payment and generate your pass.
                    </p>
                  )}
                  {isPaidEvent ? (
                    <section className="payment-qr-box">
                      <h3>Scan QR to Pay</h3>
                      <img src={activeEvent.resolvedPaymentQr || DUMMY_PAYMENT_QR} alt="Payment QR" loading="lazy" />
                      <p>
                        Pay <strong>INR {activeEvent.fee}</strong> and add UTR below.
                      </p>
                      <p className="muted-note">UPI ID: {UPI_ID}</p>
                    </section>
                  ) : (
                    <section className="payment-qr-box">
                      <h3>No Payment Required</h3>
                      <p>This event is free to register.</p>
                    </section>
                  )}

                  {isPaidEvent && (
                    <label>
                      Payment Reference / UTR
                      <input
                        value={form.paymentRef}
                        onChange={(e) => updatePaymentField("paymentRef", e.target.value)}
                        disabled={!!savedRegistration}
                      />
                    </label>
                  )}

                  <label className="checkline">
                    <input
                      type="checkbox"
                      checked={form.confirmCheck}
                      onChange={(e) => updatePaymentField("confirmCheck", e.target.checked)}
                      disabled={!!savedRegistration}
                    />
                    I confirm my registration details are correct.
                  </label>

                  <div className="form-actions">
                    <button className="btn btn-ghost" type="button" onClick={() => setCurrentStep(1)}>
                      Back
                    </button>
                    <button className="btn" type="submit" disabled={loading || !!savedRegistration}>
                      {loading ? "Processing..." : isPaidEvent ? "Complete & Generate Pass" : "Generate Pass"}
                    </button>
                  </div>
                </section>

                <section className="reg-stage reg-pass-stage" aria-hidden={currentStep !== 3}>
                  <h3>Your Pass Is Ready</h3>
                  {savedRegistration ? (
                    <>
                      <p>
                        <strong>Registration ID:</strong> {savedRegistration.registrationId}
                      </p>
                      <p>
                        <strong>Name:</strong> {savedRegistration.fullName}
                      </p>
                      <p>
                        <strong>Event:</strong> {savedRegistration.eventName}
                      </p>
                      <p>
                        <strong>Guide:</strong> {savedRegistration.guide}
                      </p>
                      <p>
                        <strong>Guide Phone:</strong> {savedRegistration.guidePhone || "N/A"}
                      </p>
                      <div className="form-actions">
                        <Link className="btn btn-ghost" to={`/events/${event.eventId}`}>
                          Back to Event
                        </Link>
                        <button className="btn" type="button" onClick={() => openPrintPassWindow(savedRegistration)}>
                          Confirm Pass
                        </button>
                      </div>
                    </>
                  ) : (
                    <p>Complete payment to unlock your pass.</p>
                  )}
                </section>
              </div>
            </div>

            <p className="alert" style={{ color: alert.type === "error" ? "#ff8a8a" : "#8fffb3" }}>
              {alert.text}
            </p>
          </form>
        </section>
      </section>
    </main>
  );
}

export default RegisterPage;
