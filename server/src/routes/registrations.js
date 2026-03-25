const express = require("express");
const Registration = require("../models/Registration");
const Event = require("../models/Event");

const router = express.Router();

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11
};

function parseEventDate(timeText) {
  const dateText = String(timeText || "").split("|")[0].trim();
  const direct = new Date(dateText);
  if (!Number.isNaN(direct.getTime())) return direct;

  const normalized = dateText
    .replace(/(\d+)(st|nd|rd|th)/gi, "$1")
    .replace(/[,./-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  let match = normalized.match(/^(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?/);
  if (match) {
    const day = Number(match[1]);
    const month = MONTH_MAP[match[2]];
    const year = Number(match[3] || new Date().getFullYear());
    if (Number.isInteger(month) && day >= 1 && day <= 31) return new Date(year, month, day);
  }

  match = normalized.match(/^([a-z]+)\s+(\d{1,2})(?:\s+(\d{4}))?/);
  if (match) {
    const month = MONTH_MAP[match[1]];
    const day = Number(match[2]);
    const year = Number(match[3] || new Date().getFullYear());
    if (Number.isInteger(month) && day >= 1 && day <= 31) return new Date(year, month, day);
  }

  return null;
}

function isRegistrationClosed(timeText) {
  const eventDate = parseEventDate(timeText);
  if (!eventDate) return false;
  const cutoff = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate() - 1);
  return new Date() >= cutoff;
}

function getRegistrationPrefix(event, subEvent) {
  const source = String(subEvent?.title || event?.title || event?.eventId || "GEN");
  const words = source.toUpperCase().match(/[A-Z0-9]+/g) || [];
  const joined = words.join("");
  return (words.length > 1 ? words.map((word) => word[0]).join("") : joined.slice(0, 4))
    .slice(0, 4)
    .padEnd(2, joined[0] || "G");
}

async function createSequentialRegistrationId(event, subEvent) {
  const prefix = getRegistrationPrefix(event, subEvent);

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const serial = 1000 + await Registration.countDocuments({ eventId: String(event.eventId || "").trim() }) + attempt;
    const registrationId = `${prefix}-${serial}`;
    const exists = await Registration.exists({ registrationId });
    if (!exists) return registrationId;
  }

  throw new Error("Could not generate a unique registration ID.");
}

function validateRegistration(body) {
  const required = ["fullName", "email", "eventId", "studentDepartment", "studentYear"];
  const missing = required.filter((key) => !String(body?.[key] || "").trim());
  if (missing.length) return `Missing required fields: ${missing.join(", ")}.`;

  if (String(body.fullName).trim().split(/\s+/).length < 2) {
    return "Please enter full name (first and last name).";
  }

  if (!/^\d{10}$/.test(String(body.phone || "").trim())) {
    return "Phone number must be exactly 10 digits.";
  }

  return null;
}

router.get("/", async (_req, res) => {
  try {
    const registrations = await Registration.find().sort({ createdAt: -1 }).lean();
    res.json({ registrations });
  } catch (_error) {
    res.status(500).json({ error: "Failed to read registrations." });
  }
});

router.post("/", async (req, res) => {
  try {
    const validationError = validateRegistration(req.body);
    if (validationError) return res.status(400).json({ error: validationError });

    const event = await Event.findOne({
      eventId: String(req.body.eventId || "").trim(),
      $or: [{ status: "active" }, { status: { $exists: false } }]
    }).lean();

    if (!event) return res.status(404).json({ error: "Event not found or not active." });

    const selectedSubEvent = String(req.body.subEventId || "").trim()
      ? (event.subEvents || []).find((sub) => sub.subEventId === String(req.body.subEventId || "").trim())
      : null;

    const effectiveTime = selectedSubEvent?.time || event.time;
    if (isRegistrationClosed(effectiveTime)) {
      return res.status(400).json({ error: "Registration closed. It is allowed only before one day of event date." });
    }

    const normalizedEmail = String(req.body.email || "").trim().toLowerCase();

    const existing = await Registration.findOne({
      normalizedEmail,
      eventId: String(req.body.eventId || "").trim()
    }).lean();

    if (existing) {
      return res.status(409).json({ error: "You have already registered for this event with this email." });
    }

    const registrationId = await createSequentialRegistrationId(event, selectedSubEvent);

    const registration = await Registration.create({
      ...req.body,
      registrationId,
      normalizedEmail
    });

    return res.status(201).json({ message: "Registration saved.", registration });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to save registration." });
  }
});

module.exports = router;
