import { uploadMediaBuffer } from '../config/cloudinary.js';
import { store } from '../utils/dataStore.js';
import { notifyUser, getSocketIO } from '../utils/notifyService.js';
import { ok, fail } from '../utils/response.js';
import { sanitizeString } from '../utils/sanitize.js';

function canAccessConversation(conversationId, user) {
  if (user.role === 'admin' || user.role === 'staff') return true;
  if (conversationId === 'campus-general') return true;
  if (conversationId === `support-${user._id}`) return true;
  if (conversationId.startsWith('dm-')) {
    const parts = conversationId.split('-');
    return parts.includes(String(user._id));
  }
  return conversationId.startsWith('item-') || conversationId.startsWith('complaint-');
}

export async function listConversations(req, res, next) {
  try {
    const recentMessages = await store.messages.listConversationsForUser(
      req.user._id,
      req.user.role
    );
    const ownSupportId = `support-${req.user._id}`;

    const conversations = [
      {
        conversationId: 'campus-general',
        title: 'Campus General Announcements & Q&A',
        subtitle: 'Open campus community & staff desk',
        channel: 'support',
      },
    ];

    if (req.user.role === 'student') {
      conversations.push({
        conversationId: ownSupportId,
        title: 'Direct Campus Helpdesk',
        subtitle: 'Private support thread with Admin & Staff',
        channel: 'support',
      });
    }

    const seenIds = new Set(conversations.map((c) => c.conversationId));
    for (const msg of recentMessages) {
      if (!seenIds.has(msg.conversationId)) {
        seenIds.add(msg.conversationId);
        conversations.push({
          conversationId: msg.conversationId,
          title: msg.conversationId.startsWith('support-')
            ? `Support: ${msg.sender?.name || 'Student'}`
            : msg.conversationId.startsWith('item-')
            ? 'Lost & Found Inquiry'
            : msg.conversationId,
          subtitle: msg.text,
          channel: msg.channel || 'direct',
          lastMessageAt: msg.createdAt,
        });
      }
    }

    // Attach latest message snippet to default channels
    const msgByConv = new Map(recentMessages.map((m) => [m.conversationId, m]));
    const enriched = conversations.map((c) => {
      const latest = msgByConv.get(c.conversationId);
      return {
        ...c,
        lastMessage: latest ? latest.text : c.subtitle,
        lastMessageAt: latest ? latest.createdAt : c.lastMessageAt || null,
      };
    });

    return ok(res, { conversations: enriched });
  } catch (err) {
    next(err);
  }
}

export async function getMessages(req, res, next) {
  try {
    const conversationId = sanitizeString(req.params.conversationId, 120);
    if (!canAccessConversation(conversationId, req.user)) {
      return fail(res, 'Access denied to this conversation.', 403);
    }
    const messages = await store.messages.findByConversation(conversationId);
    return ok(res, { messages });
  } catch (err) {
    next(err);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const conversationId = sanitizeString(req.body.conversationId, 120) || 'campus-general';
    if (!canAccessConversation(conversationId, req.user)) {
      return fail(res, 'Access denied to this conversation.', 403);
    }

    const text = sanitizeString(req.body.text, 2000);
    if (!text && !req.file) {
      return fail(res, 'Message text or attachment is required.', 400);
    }

    let attachment = { url: '', resourceType: '', originalName: '' };
    if (req.file) {
      const uploaded = await uploadMediaBuffer(req.file, 'campusdesk/chat');
      attachment = {
        url: uploaded.url,
        resourceType: uploaded.resourceType,
        originalName: uploaded.originalName,
      };
    }

    const recipientId = req.body.recipientId ? sanitizeString(req.body.recipientId, 60) : null;
    const message = await store.messages.create({
      conversationId,
      sender: req.user._id,
      recipient: recipientId || null,
      channel: conversationId === 'campus-general' || conversationId.startsWith('support-') ? 'support' : 'direct',
      relatedEntityType: sanitizeString(req.body.relatedEntityType, 30) || 'general',
      relatedEntityId: sanitizeString(req.body.relatedEntityId, 60) || '',
      text: text || `Shared ${attachment.originalName}`,
      attachment,
      readBy: [req.user._id],
    });

    const io = getSocketIO();
    if (io) {
      io.to(`conversation:${conversationId}`).emit('chat:message', message);
      if (conversationId.startsWith('support-')) {
        io.to('role:admin').to('role:staff').emit('chat:message', message);
      }
    }

    if (recipientId && recipientId !== req.user._id) {
      await notifyUser({
        userId: recipientId,
        title: `New message from ${req.user.name}`,
        message: text.slice(0, 120) || 'Sent an attachment',
        type: 'chat',
        relatedId: conversationId,
      });
    }

    return ok(res, { message }, 'Message sent.', 201);
  } catch (err) {
    next(err);
  }
}
