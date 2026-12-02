import { uploadMediaBuffer } from '../config/cloudinary.js';
import { store } from '../utils/dataStore.js';
import { notifyUser, broadcastToRoles, getSocketIO } from '../utils/notifyService.js';
import { statusUpdateEmailTemplate } from '../utils/emailTemplates.js';
import { ok, fail } from '../utils/response.js';
import { sanitizeString } from '../utils/sanitize.js';

const VALID_CATEGORIES = new Set([
  'Internet',
  'Electricity',
  'Water',
  'Maintenance',
  'Cleanliness',
  'Security',
  'Other',
]);
const VALID_STATUSES = new Set(['Submitted', 'In Progress', 'Resolved']);
const VALID_PRIORITIES = new Set(['Low', 'Medium', 'High']);

export async function listComplaints(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === 'student') {
      filter.submittedBy = req.user._id;
    }
    if (req.query.status && VALID_STATUSES.has(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.category && VALID_CATEGORIES.has(req.query.category)) {
      filter.category = req.query.category;
    }

    let complaints = await store.complaints.findAll(filter);
    const q = sanitizeString(req.query.q || '', 100).toLowerCase();
    if (q) {
      complaints = complaints.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          (c.location || '').toLowerCase().includes(q)
      );
    }

    return ok(res, { complaints });
  } catch (err) {
    next(err);
  }
}

export async function createComplaint(req, res, next) {
  try {
    const title = sanitizeString(req.body.title, 150);
    const category = VALID_CATEGORIES.has(req.body.category) ? req.body.category : 'Other';
    const description = sanitizeString(req.body.description, 2500);
    const location = sanitizeString(req.body.location, 120) || 'Main Campus';
    const priority = VALID_PRIORITIES.has(req.body.priority) ? req.body.priority : 'Medium';

    if (!title || !description) {
      return fail(res, 'Complaint title and description are required.', 400);
    }

    let attachment = {
      url: '',
      publicId: '',
      resourceType: '',
      originalName: '',
      format: '',
      bytes: 0,
    };
    if (req.file) {
      attachment = await uploadMediaBuffer(req.file, 'campusdesk/complaints');
    }

    const complaint = await store.complaints.create({
      title,
      category,
      description,
      location,
      priority,
      status: 'Submitted',
      resolutionNotes: '',
      attachment,
      submittedBy: req.user._id,
    });

    broadcastToRoles(['admin', 'staff'], 'complaint:created', complaint);

    return ok(res, { complaint }, 'Complaint submitted successfully.', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateComplaintStatus(req, res, next) {
  try {
    const complaint = await store.complaints.findById(req.params.id);
    if (!complaint) {
      return fail(res, 'Complaint not found.', 404);
    }

    const status = sanitizeString(req.body.status, 30);
    if (!VALID_STATUSES.has(status)) {
      return fail(res, 'Status must be Submitted, In Progress, or Resolved.', 400);
    }

    const resolutionNotes = sanitizeString(req.body.resolutionNotes || '', 1000);
    const updated = await store.complaints.updateById(req.params.id, {
      status,
      resolutionNotes,
      assignedTo: req.user._id,
    });

    const ownerId = String(complaint.submittedBy?._id || complaint.submittedBy);
    const io = getSocketIO();
    if (io) {
      io.to(`user:${ownerId}`).emit('complaint:updated', updated);
      broadcastToRoles(['admin', 'staff'], 'complaint:updated', updated);
    }

    await notifyUser({
      userId: ownerId,
      userEmail: complaint.submittedBy?.email,
      title: `Complaint ${status}`,
      message: `Your ${complaint.category} complaint "${complaint.title}" is now ${status}.`,
      type: 'complaint',
      relatedId: complaint._id,
      emailPayload: statusUpdateEmailTemplate({
        name: complaint.submittedBy?.name || 'Campus Member',
        entityType: 'Facility Complaint',
        title: complaint.title,
        newStatus: status,
        notes: resolutionNotes,
      }),
    });

    return ok(res, { complaint: updated }, 'Complaint status updated.');
  } catch (err) {
    next(err);
  }
}

export async function deleteComplaint(req, res, next) {
  try {
    const complaint = await store.complaints.findById(req.params.id);
    if (!complaint) {
      return fail(res, 'Complaint not found.', 404);
    }
    const ownerId = String(complaint.submittedBy?._id || complaint.submittedBy);
    if (ownerId !== String(req.user._id) && req.user.role !== 'admin') {
      return fail(res, 'Not authorized to delete this complaint.', 403);
    }
    if (req.user.role !== 'admin' && complaint.status !== 'Submitted') {
      return fail(res, 'Complaints already in progress cannot be deleted.', 400);
    }

    await store.complaints.deleteById(req.params.id);
    return ok(res, {}, 'Complaint deleted.');
  } catch (err) {
    next(err);
  }
}
