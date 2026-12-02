import { store } from '../utils/dataStore.js';
import { notifyUser, broadcastToRoles, getSocketIO } from '../utils/notifyService.js';
import { statusUpdateEmailTemplate } from '../utils/emailTemplates.js';
import { ok, fail } from '../utils/response.js';
import { sanitizeString } from '../utils/sanitize.js';

const VALID_STATUSES = new Set(['Pending', 'Approved', 'Completed', 'Declined']);

export async function listEvents(_req, res, next) {
  try {
    const events = await store.events.findAll();
    const volunteers = await store.volunteers.findAll();
    const enriched = events.map((ev) => ({
      ...ev,
      registeredCount: volunteers.filter(
        (v) => v.eventName === ev.title && v.status !== 'Declined'
      ).length,
    }));
    return ok(res, { events: enriched });
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const title = sanitizeString(req.body.title, 140);
    const date = sanitizeString(req.body.date, 60);
    const location = sanitizeString(req.body.location, 120);
    const category = sanitizeString(req.body.category, 60) || 'Campus Event';
    const description = sanitizeString(req.body.description, 500);
    const slotsTotal = Math.max(1, Math.min(500, Number(req.body.slotsTotal) || 25));

    if (!title || !date || !location) {
      return fail(res, 'Event title, date, and location are required.', 400);
    }

    const event = await store.events.create({
      title,
      date,
      location,
      category,
      description,
      slotsTotal,
    });

    return ok(res, { event }, 'Campus event created.', 201);
  } catch (err) {
    next(err);
  }
}

export async function listVolunteers(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === 'student') {
      filter.user = req.user._id;
    }
    if (req.query.status && VALID_STATUSES.has(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.eventName) {
      filter.eventName = sanitizeString(req.query.eventName, 140);
    }

    let volunteers = await store.volunteers.findAll(filter);
    const q = sanitizeString(req.query.q || '', 100).toLowerCase();
    if (q) {
      volunteers = volunteers.filter(
        (v) =>
          v.fullName.toLowerCase().includes(q) ||
          v.eventName.toLowerCase().includes(q) ||
          (v.skills || '').toLowerCase().includes(q)
      );
    }

    return ok(res, { volunteers });
  } catch (err) {
    next(err);
  }
}

export async function registerVolunteer(req, res, next) {
  try {
    const fullName = sanitizeString(req.body.fullName, 120) || req.user.name;
    const email = sanitizeString(req.body.email, 150).toLowerCase() || req.user.email;
    const phone = sanitizeString(req.body.phone, 30) || req.user.phone || '';
    const eventName = sanitizeString(req.body.eventName, 140);
    const eventDate = sanitizeString(req.body.eventDate, 60);
    const availability = sanitizeString(req.body.availability, 200);
    const skills = sanitizeString(req.body.skills, 200);
    const notes = sanitizeString(req.body.notes, 1000);

    if (!eventName || !availability) {
      return fail(res, 'Event name and availability are required.', 400);
    }

    const volunteer = await store.volunteers.create({
      fullName,
      email,
      phone,
      eventName,
      eventDate,
      availability,
      skills,
      notes,
      status: 'Pending',
      user: req.user._id,
    });

    broadcastToRoles(['admin', 'staff'], 'volunteer:created', volunteer);

    return ok(res, { volunteer }, 'Volunteer registration submitted.', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateVolunteerStatus(req, res, next) {
  try {
    const volunteer = await store.volunteers.findById(req.params.id);
    if (!volunteer) {
      return fail(res, 'Volunteer registration not found.', 404);
    }

    const status = sanitizeString(req.body.status, 30);
    if (!VALID_STATUSES.has(status)) {
      return fail(res, 'Invalid volunteer status.', 400);
    }

    const updated = await store.volunteers.updateById(req.params.id, { status });

    const ownerId = String(volunteer.user?._id || volunteer.user);
    const io = getSocketIO();
    if (io) {
      io.to(`user:${ownerId}`).emit('volunteer:updated', updated);
      broadcastToRoles(['admin'], 'volunteer:updated', updated);
    }

    await notifyUser({
      userId: ownerId,
      userEmail: volunteer.email,
      title: `Volunteer Application ${status}`,
      message: `Your volunteer shift for "${volunteer.eventName}" is now ${status}.`,
      type: 'volunteer',
      relatedId: volunteer._id,
      emailPayload: statusUpdateEmailTemplate({
        name: volunteer.fullName,
        entityType: 'Volunteer Shift',
        title: volunteer.eventName,
        newStatus: status,
      }),
    });

    return ok(res, { volunteer: updated }, 'Volunteer status updated.');
  } catch (err) {
    next(err);
  }
}

export async function deleteVolunteer(req, res, next) {
  try {
    const volunteer = await store.volunteers.findById(req.params.id);
    if (!volunteer) {
      return fail(res, 'Registration not found.', 404);
    }
    const ownerId = String(volunteer.user?._id || volunteer.user);
    if (ownerId !== String(req.user._id) && req.user.role !== 'admin') {
      return fail(res, 'Not authorized to cancel this registration.', 403);
    }
    await store.volunteers.deleteById(req.params.id);
    return ok(res, {}, 'Volunteer registration removed.');
  } catch (err) {
    next(err);
  }
}
