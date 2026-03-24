const express = require("express");

const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const ContactMessage = require("../models/ContactMessage");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth, requireRole("super_admin", "admin"));

router.get("/coordinators", async (_req, res) => {
  try {
    const coordinators = await User.find({ role: "coordinator", isActive: true }).sort({ createdAt: -1 }).lean();

    const eventIdsByCoordinator = new Map();
    const eventsByCoordinator = new Map();
    const events = await Event.find({ coordinatorId: { $exists: true, $ne: null } }).lean();
    events.forEach((event) => {
      const key = String(event.coordinatorId || "");
      if (!key) return;
      if (!eventIdsByCoordinator.has(key)) eventIdsByCoordinator.set(key, []);
      if (!eventsByCoordinator.has(key)) eventsByCoordinator.set(key, []);
      eventIdsByCoordinator.get(key).push(event.eventId);
      eventsByCoordinator.get(key).push(event);
    });

    const list = await Promise.all(
      coordinators.map(async (c) => {
        const eventIds = eventIdsByCoordinator.get(String(c._id)) || [];
        const coordinatorEvents = eventsByCoordinator.get(String(c._id)) || [];
        const participantCount = eventIds.length ? await Registration.countDocuments({ eventId: { $in: eventIds } }) : 0;
        const pendingCount = coordinatorEvents.filter((event) => event.status === "pending").length;
        const status = pendingCount > 0 ? "pending" : "active";

        return {
          id: c._id,
          name: c.name,
          phone: c.phone || "N/A",
          department: c.department || "N/A",
          participantCount,
          photoUrl: c.photoUrl || "",
          status,
          totalEvents: coordinatorEvents.length,
          pendingCount
        };
      })
    );

    return res.json({ coordinators: list });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to load coordinators." });
  }
});

router.get("/coordinators/:id", async (req, res) => {
  try {
    const coordinator = await User.findOne({ _id: req.params.id, role: "coordinator", isActive: true }).lean();
    if (!coordinator) return res.status(404).json({ error: "Coordinator not found." });

    const events = await Event.find({ coordinatorId: coordinator._id }).sort({ createdAt: -1 }).lean();

    return res.json({
      coordinator: {
        id: coordinator._id,
        name: coordinator.name,
        username: coordinator.username || "N/A",
        phone: coordinator.phone || "N/A",
        email: coordinator.email,
        department: coordinator.department || "N/A",
        status: coordinator.isActive ? "Active" : "Inactive",
        photoUrl: coordinator.photoUrl || "",
        events: events.map((e) => ({
          id: e._id,
          eventId: e.eventId,
          title: e.title,
          description: e.description,
          department: e.department,
          fee: e.fee,
          time: e.time,
          address: e.address,
          posterUrl: e.posterUrl || "",
          status: e.status || "active"
        }))
      }
    });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to load coordinator details." });
  }
});

router.patch("/events/:id/status", async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!["pending", "active"].includes(status)) {
      return res.status(400).json({ error: "Status must be pending or active." });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found." });

    event.status = status;
    event.approvedAt = status === "active" ? new Date() : undefined;
    await event.save();

    return res.json({ message: "Event status updated.", event });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to update event status." });
  }
});

router.get("/messages/unread-count", async (_req, res) => {
  try {
    const unreadCount = await ContactMessage.countDocuments({ isRead: false });
    return res.json({ unreadCount });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to load unread message count." });
  }
});

router.get("/messages", async (_req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    return res.json({
      messages: messages.map((item) => ({
        id: item._id,
        name: item.name,
        email: item.email,
        phone: item.phone || "",
        subject: item.subject,
        message: item.message,
        isRead: Boolean(item.isRead),
        readAt: item.readAt || null,
        createdAt: item.createdAt
      }))
    });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to load messages." });
  }
});

router.patch("/messages/:id/read", async (req, res) => {
  try {
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: true, readAt: new Date() },
      { new: true }
    ).lean();

    if (!updated) return res.status(404).json({ error: "Message not found." });

    return res.json({ message: "Message marked as read." });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to update message status." });
  }
});

router.delete("/coordinators/:id", async (req, res) => {
  try {
    const coordinator = await User.findOne({ _id: req.params.id, role: "coordinator" });
    if (!coordinator) return res.status(404).json({ error: "Coordinator not found." });

    coordinator.isActive = false;
    await coordinator.save();

    await Event.updateMany({ coordinatorId: coordinator._id }, { $unset: { coordinatorId: 1 } });

    return res.json({ message: "Coordinator deleted." });
  } catch (_error) {
    return res.status(500).json({ error: "Failed to delete coordinator." });
  }
});

module.exports = router;
