const express = require("express");

const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { requireAuth, requireRole } = require("../middleware/auth");
const { upload, fileToPublicUrl } = require("../utils/upload");

const router = express.Router();

router.use(requireAuth, requireRole("coordinator"));

router.get("/me", async (req, res) => {
  try {
    const coordinator = await User.findById(req.user.id).lean();
    if (!coordinator || !coordinator.isActive) return res.status(404).json({ error: "Coordinator not found." });

    const events = await Event.find({ coordinatorId: coordinator._id }).sort({ createdAt: -1 }).lean();
    return res.json({
      coordinator: {
        id: coordinator._id,
        name: coordinator.name,
        username: coordinator.username || "",
        phone: coordinator.phone || "",
        email: coordinator.email,
        department: coordinator.department || "",
        photoUrl: coordinator.photoUrl || ""
      },
      events
    });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to load profile." });
  }
});

router.put("/me", upload.single("photo"), async (req, res) => {
  try {
    const { name, phone, department, photoUrl } = req.body || {};
    const coordinator = await User.findById(req.user.id);
    if (!coordinator || !coordinator.isActive) return res.status(404).json({ error: "Coordinator not found." });

    if (name) coordinator.name = String(name).trim();
    if (phone !== undefined) {
      const normalizedPhone = String(phone || "").replace(/\D/g, "").trim();
      if (normalizedPhone && !/^\d{10}$/.test(normalizedPhone)) {
        return res.status(400).json({ error: "Phone number must be exactly 10 digits." });
      }
      coordinator.phone = normalizedPhone;
    }
    if (department) coordinator.department = String(department).trim();

    const uploadedPhotoUrl = fileToPublicUrl(req, req.file);
    if (uploadedPhotoUrl) coordinator.photoUrl = uploadedPhotoUrl;
    else if (photoUrl !== undefined) coordinator.photoUrl = String(photoUrl || "").trim();

    await coordinator.save();

    return res.json({
      message: "Profile updated.",
      coordinator: {
        id: coordinator._id,
        name: coordinator.name,
        username: coordinator.username || "",
        phone: coordinator.phone || "",
        email: coordinator.email,
        department: coordinator.department || "",
        photoUrl: coordinator.photoUrl || ""
      }
    });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to update profile." });
  }
});

router.get("/participants", async (req, res) => {
  try {
    const events = await Event.find({ coordinatorId: req.user.id }).lean();
    const eventIds = events.map((e) => e.eventId);
    const participants = eventIds.length
      ? await Registration.find({ eventId: { $in: eventIds } }).sort({ createdAt: -1 }).lean()
      : [];

    return res.json({ participants });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to load participants." });
  }
});

router.post("/events", upload.fields([
  { name: "poster", maxCount: 1 },
  { name: "paymentQr", maxCount: 1 }
]), async (req, res) => {
  try {
    const coordinator = await User.findById(req.user.id).lean();
    if (!coordinator || !coordinator.isActive) return res.status(404).json({ error: "Coordinator not found." });

    const {
      eventId,
      title,
      shortDescription,
      description,
      fee,
      isTeamEvent,
      teamSize,
      time,
      address,
      posterUrl,
      paymentQrUrl,
      rules,
      subEvents
    } = req.body || {};

    if (!title || !shortDescription || !description) {
      return res.status(400).json({ error: "Title, one-line description and detailed description are required." });
    }

    const baseEventId = String(eventId || title || "event")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "event";
    const normalizedEventId = `${baseEventId}-${Date.now().toString(36)}`;

    const exists = await Event.findOne({ eventId: normalizedEventId }).lean();
    if (exists) return res.status(409).json({ error: "Event id already exists." });

    let parsedRules = [];
    if (Array.isArray(rules)) parsedRules = rules.filter(Boolean);
    else if (typeof rules === "string") {
      try {
        const maybeArray = JSON.parse(rules);
        parsedRules = Array.isArray(maybeArray) ? maybeArray.filter(Boolean) : [];
      } catch {
        parsedRules = rules.split("\n").map((x) => x.trim()).filter(Boolean);
      }
    }

    let parsedSubEvents = [];
    if (Array.isArray(subEvents)) parsedSubEvents = subEvents;
    else if (typeof subEvents === "string") {
      try {
        const maybeArray = JSON.parse(subEvents);
        parsedSubEvents = Array.isArray(maybeArray) ? maybeArray : [];
      } catch {
        parsedSubEvents = [];
      }
    }

    const uploadedPosterUrl = fileToPublicUrl(req, req.files?.poster?.[0]);
    const uploadedPaymentQrUrl = fileToPublicUrl(req, req.files?.paymentQr?.[0]);
    const finalFee = Number(fee || 0);
    const normalizedTeamSize = Math.max(1, Number(teamSize || 1));
    const derivedIsTeamEvent = normalizedTeamSize > 1;
    const finalPaymentQrUrl = String(uploadedPaymentQrUrl || paymentQrUrl || "").trim();
    if (finalFee > 0 && !finalPaymentQrUrl) {
      return res.status(400).json({ error: "Payment QR is required for paid events." });
    }

    const event = await Event.create({
      eventId: normalizedEventId,
      department: coordinator.department || "General",
      title: String(title).trim(),
      shortDescription: String(shortDescription).trim(),
      description: String(description).trim(),
      fee: finalFee,
      paymentQrUrl: finalPaymentQrUrl,
      isTeamEvent: derivedIsTeamEvent,
      teamSize: normalizedTeamSize,
      time: String(time || "").trim() || "To be announced",
      address: String(address || "").trim() || "To be announced",
      guide: coordinator.name,
      guidePhone: coordinator.phone || "N/A",
      posterUrl: String(uploadedPosterUrl || posterUrl || "").trim(),
      rules: parsedRules,
      subEvents: parsedSubEvents
        .map((sub) => ({
          subEventId: String(sub.subEventId || "").trim(),
          title: String(sub.title || "").trim(),
          description: String(sub.description || "").trim(),
          isTeamEvent: Boolean(sub.isTeamEvent),
          teamSize: Number(sub.teamSize || 1),
          fee: Number(sub.fee || 0),
          address: String(sub.address || "").trim(),
          time: String(sub.time || "").trim(),
          guide: String(sub.guide || coordinator.name).trim(),
          guidePhone: String(sub.guidePhone || coordinator.phone || "N/A").trim(),
          rules: Array.isArray(sub.rules) ? sub.rules.filter(Boolean) : []
        }))
        .filter((sub) => sub.subEventId && sub.title),
      coordinatorId: coordinator._id,
      status: "pending"
    });

    return res.status(201).json({
      message: "Event added and sent for admin approval.",
      event
    });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to add event." });
  }
});

module.exports = router;
