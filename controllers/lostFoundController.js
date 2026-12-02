import { uploadMediaBuffer } from '../config/cloudinary.js';
import { store } from '../utils/dataStore.js';
import { extractKeywords, findKeywordMatches } from '../utils/keywordMatcher.js';
import { notifyUser, getSocketIO } from '../utils/notifyService.js';
import { keywordMatchEmailTemplate, statusUpdateEmailTemplate } from '../utils/emailTemplates.js';
import { ok, fail } from '../utils/response.js';
import { sanitizeString } from '../utils/sanitize.js';

const VALID_TYPES = new Set(['lost', 'found']);
const VALID_STATUSES = new Set(['Pending', 'Found', 'Claimed']);
const VALID_CATEGORIES = new Set([
  'Electronics',
  'Documents & IDs',
  'Bags & Accessories',
  'Keys & Wallet',
  'Books & Notes',
  'Other',
]);

export async function listLostFound(req, res, next) {
  try {
    const filter = {};
    if (req.query.type && VALID_TYPES.has(req.query.type)) {
      filter.type = req.query.type;
    }
    if (req.query.status && VALID_STATUSES.has(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.category && VALID_CATEGORIES.has(req.query.category)) {
      filter.category = req.query.category;
    }
    if (req.query.mine === 'true') {
      filter.postedBy = req.user._id;
    }

    let items = await store.lostFound.findAll(filter);
    const q = sanitizeString(req.query.q || '', 100).toLowerCase();
    if (q) {
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          (i.location || '').toLowerCase().includes(q)
      );
    }

    return ok(res, { items });
  } catch (err) {
    next(err);
  }
}

export async function getMatches(req, res, next) {
  try {
    const item = await store.lostFound.findById(req.params.id);
    if (!item) {
      return fail(res, 'Lost & Found item not found.', 404);
    }
    const allItems = await store.lostFound.findAll();
    const matches = findKeywordMatches(item, allItems);
    return ok(res, { matches });
  } catch (err) {
    next(err);
  }
}

export async function createLostFound(req, res, next) {
  try {
    const title = sanitizeString(req.body.title, 140);
    const description = sanitizeString(req.body.description, 2000);
    const type = sanitizeString(req.body.type, 10).toLowerCase();
    const category = VALID_CATEGORIES.has(req.body.category) ? req.body.category : 'Other';
    const location = sanitizeString(req.body.location, 120) || 'Main Campus';
    const dateOccurred = req.body.dateOccurred ? new Date(req.body.dateOccurred) : new Date();

    if (!title || !description || !VALID_TYPES.has(type)) {
      return fail(res, 'Title, description, and valid item type (lost or found) are required.', 400);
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
      attachment = await uploadMediaBuffer(req.file, 'campusdesk/lost-found');
    }

    const keywords = extractKeywords(`${title} ${description} ${category} ${location}`);

    const created = await store.lostFound.create({
      title,
      description,
      type,
      category,
      location,
      dateOccurred,
      status: 'Pending',
      attachment,
      keywords,
      postedBy: req.user._id,
    });

    const io = getSocketIO();
    if (io) {
      io.emit('lostfound:created', created);
    }

    // Run keyword matching against existing items
    const allItems = await store.lostFound.findAll();
    const matches = findKeywordMatches(created, allItems);

    for (const m of matches) {
      const targetOwnerId = m.item.postedBy?._id || m.item.postedBy;
      const targetOwnerEmail = m.item.postedBy?.email;
      const targetOwnerName = m.item.postedBy?.name || 'Campus Member';

      if (targetOwnerId && String(targetOwnerId) !== String(req.user._id)) {
        await notifyUser({
          userId: targetOwnerId,
          userEmail: targetOwnerEmail,
          title: 'Potential Lost & Found Match',
          message: `"${created.title}" shares keywords (${m.matchedKeywords.join(', ') || category}) with your post "${m.item.title}".`,
          type: 'match',
          relatedId: created._id,
          emailPayload: keywordMatchEmailTemplate({
            name: targetOwnerName,
            itemTitle: m.item.title,
            matchedTitle: created.title,
            keywords: m.matchedKeywords.length ? m.matchedKeywords : [category],
          }),
        });
      }
    }

    return ok(res, { item: created, matches }, 'Item posted successfully.', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateLostFoundStatus(req, res, next) {
  try {
    const item = await store.lostFound.findById(req.params.id);
    if (!item) {
      return fail(res, 'Lost & Found item not found.', 404);
    }

    const ownerId = String(item.postedBy?._id || item.postedBy);
    const isOwner = ownerId === String(req.user._id);
    const isPrivileged = req.user.role === 'admin' || req.user.role === 'staff';

    if (!isOwner && !isPrivileged) {
      return fail(res, 'You are not authorized to update this item status.', 403);
    }

    const status = sanitizeString(req.body.status, 30);
    if (!VALID_STATUSES.has(status)) {
      return fail(res, 'Status must be Pending, Found, or Claimed.', 400);
    }

    const updates = { status };
    if (status === 'Found' || status === 'Claimed') {
      updates.claimedBy = req.user._id;
    }

    const updated = await store.lostFound.updateById(req.params.id, updates);

    const io = getSocketIO();
    if (io) {
      io.emit('lostfound:updated', updated);
    }

    if (!isOwner && ownerId) {
      await notifyUser({
        userId: ownerId,
        userEmail: item.postedBy?.email,
        title: 'Lost & Found Status Updated',
        message: `Your item "${item.title}" is now marked as ${status}.`,
        type: 'lost_found',
        relatedId: item._id,
        emailPayload: statusUpdateEmailTemplate({
          name: item.postedBy?.name || 'Campus Member',
          entityType: 'Lost & Found Post',
          title: item.title,
          newStatus: status,
        }),
      });
    }

    return ok(res, { item: updated }, 'Item status updated.');
  } catch (err) {
    next(err);
  }
}

export async function deleteLostFound(req, res, next) {
  try {
    const item = await store.lostFound.findById(req.params.id);
    if (!item) {
      return fail(res, 'Item not found.', 404);
    }

    const ownerId = String(item.postedBy?._id || item.postedBy);
    if (ownerId !== String(req.user._id) && req.user.role !== 'admin') {
      return fail(res, 'Not authorized to remove this post.', 403);
    }

    await store.lostFound.deleteById(req.params.id);
    const io = getSocketIO();
    if (io) {
      io.emit('lostfound:deleted', { _id: req.params.id });
    }
    return ok(res, {}, 'Item removed.');
  } catch (err) {
    next(err);
  }
}
