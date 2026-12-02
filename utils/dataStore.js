import crypto from 'crypto';
import mongoose from 'mongoose';
import { isMongoConnected } from '../config/db.js';
import { User } from '../models/User.js';
import { LostFoundItem } from '../models/LostFoundItem.js';
import { Complaint } from '../models/Complaint.js';
import { Volunteer } from '../models/Volunteer.js';
import { Notification } from '../models/Notification.js';
import { Message } from '../models/Message.js';
import { CampusEvent } from '../models/CampusEvent.js';
import { extractKeywords } from './keywordMatcher.js';

function newObjectId() {
  return new mongoose.Types.ObjectId().toString();
}

const seedUsers = [
  {
    _id: '65f000000000000000000101',
    name: 'Amina Tariq',
    email: 'amina.tariq@campus.edu',
    username: 'amina.tariq',
    phone: '+92 300 4128901',
    department: 'Web & Mobile Engineering',
    role: 'student',
    passwordHash: '',
    avatar: { url: '', publicId: '' },
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
  {
    _id: '65f000000000000000000102',
    name: 'Bilal Ahmed',
    email: 'bilal.ahmed@campus.edu',
    username: 'bilal.ahmed',
    phone: '+92 321 9845120',
    department: 'Campus Facilities',
    role: 'staff',
    passwordHash: '',
    avatar: { url: '', publicId: '' },
    createdAt: new Date(Date.now() - 86400000 * 21).toISOString(),
  },
  {
    _id: '65f000000000000000000103',
    name: 'Sara Siddiqui',
    email: 'sara.siddiqui@campus.edu',
    username: 'sara.siddiqui',
    phone: '+92 333 7710293',
    department: 'UI/UX & AI Lab',
    role: 'student',
    passwordHash: '',
    avatar: { url: '', publicId: '' },
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
];

const defaultEvents = [
  {
    _id: '65f000000000000000000201',
    title: 'Annual Campus Tech Hackathon 2026',
    date: 'May 24, 2026',
    location: 'Main Auditorium & Lab 3',
    slotsTotal: 40,
    category: 'Tech & Hackathon',
    description: 'Coordinate participant check-in, mentor desks, and demo stage logistics.',
  },
  {
    _id: '65f000000000000000000202',
    title: 'Freshman Orientation & Lab Tour',
    date: 'June 02, 2026',
    location: 'Block A Courtyard',
    slotsTotal: 25,
    category: 'Student Onboarding',
    description: 'Guide new batches through computer labs, library registration, and portal setup.',
  },
  {
    _id: '65f000000000000000000203',
    title: 'Career Fair & Employer Showcase',
    date: 'June 18, 2026',
    location: 'Innovation Hall',
    slotsTotal: 30,
    category: 'Career Services',
    description: 'Assist visiting recruiters, booth setup, and student portfolio reviews.',
  },
];

const memoryStore = {
  users: [...seedUsers],
  campusEvents: [...defaultEvents],
  lostFoundItems: [
    {
      _id: '65f000000000000000000301',
      title: 'Space Gray MacBook Charger 67W',
      description: 'Left USB-C 67W charger adapter near desk 14 in Computer Lab 2 after evening batch.',
      type: 'lost',
      category: 'Electronics',
      location: 'Computer Lab 2',
      dateOccurred: new Date(Date.now() - 86400000 * 2).toISOString(),
      status: 'Pending',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      keywords: extractKeywords('Space Gray MacBook Charger 67W USB-C Computer Lab 2 Electronics'),
      postedBy: '65f000000000000000000101',
      claimedBy: null,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      _id: '65f000000000000000000302',
      title: 'Found Apple USB-C MacBook Charger',
      description: 'Found a 67W white/gray MacBook USB-C power adapter next to workstation 14 in Lab 2.',
      type: 'found',
      category: 'Electronics',
      location: 'Computer Lab 2',
      dateOccurred: new Date(Date.now() - 86400000 * 1).toISOString(),
      status: 'Pending',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      keywords: extractKeywords('Found Apple USB-C MacBook Charger 67W power adapter Lab 2 Electronics'),
      postedBy: '65f000000000000000000103',
      claimedBy: null,
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      _id: '65f000000000000000000303',
      title: 'Student ID Card — Batch 14',
      description: 'Blue lanyard with campus ID card found near the Main Cafeteria entrance.',
      type: 'found',
      category: 'Documents & IDs',
      location: 'Main Cafeteria',
      dateOccurred: new Date(Date.now() - 86400000 * 3).toISOString(),
      status: 'Found',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      keywords: extractKeywords('Student ID Card Batch 14 Blue lanyard Cafeteria Documents'),
      postedBy: '65f000000000000000000102',
      claimedBy: '65f000000000000000000101',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      _id: '65f000000000000000000304',
      title: 'Black Canvas Laptop Backpack',
      description: 'Misplaced backpack containing React notes and mechanical pencil case in Seminar Room B.',
      type: 'lost',
      category: 'Bags & Accessories',
      location: 'Seminar Room B',
      dateOccurred: new Date(Date.now() - 86400000 * 4).toISOString(),
      status: 'Pending',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      keywords: extractKeywords('Black Canvas Laptop Backpack React notes Seminar Room B'),
      postedBy: '65f000000000000000000103',
      claimedBy: null,
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
  ],
  complaints: [
    {
      _id: '65f000000000000000000401',
      title: 'Lab 3 Wi-Fi Access Point Drops Every 15 Minutes',
      category: 'Internet',
      description: 'Students in the north row of Lab 3 lose Wi-Fi connectivity repeatedly during live coding assessments.',
      location: 'Computer Lab 3, Floor 2',
      priority: 'High',
      status: 'In Progress',
      resolutionNotes: 'Network team inspecting ceiling AP switch port.',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      submittedBy: '65f000000000000000000101',
      assignedTo: '65f000000000000000000102',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      _id: '65f000000000000000000402',
      title: 'Water Dispenser Cooling Unit Not Working',
      category: 'Water',
      description: 'The corridor water dispenser outside Auditorium Hall is dispensing warm water and leaking slightly at the tray.',
      location: 'Auditorium Corridor',
      priority: 'Medium',
      status: 'Submitted',
      resolutionNotes: '',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      submittedBy: '65f000000000000000000103',
      assignedTo: null,
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      _id: '65f000000000000000000403',
      title: 'Backup Generator Switchover Delay in Block B',
      category: 'Electricity',
      description: 'Power sockets in Block B Room 204 flicker for 30 seconds during afternoon load transfer.',
      location: 'Block B, Room 204',
      priority: 'High',
      status: 'Resolved',
      resolutionNotes: 'Replaced relay breaker and tested UPS switchover.',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      submittedBy: '65f000000000000000000101',
      assignedTo: '65f000000000000000000102',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      _id: '65f000000000000000000404',
      title: 'Projector HDMI Port Loose in Lecture Hall 1',
      category: 'Maintenance',
      description: 'Display flickers unless HDMI cable is held at an angle on the podium.',
      location: 'Lecture Hall 1',
      priority: 'Low',
      status: 'Submitted',
      resolutionNotes: '',
      attachment: { url: '', publicId: '', resourceType: '', originalName: '', format: '', bytes: 0 },
      submittedBy: '65f000000000000000000103',
      assignedTo: null,
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    },
  ],
  volunteers: [
    {
      _id: '65f000000000000000000501',
      fullName: 'Amina Tariq',
      email: 'amina.tariq@campus.edu',
      phone: '+92 300 4128901',
      eventName: 'Annual Campus Tech Hackathon 2026',
      eventDate: 'May 24, 2026',
      availability: 'Full Day (9:00 AM - 6:00 PM)',
      skills: 'Registration Desk, React Mentoring',
      notes: 'Happy to assist with team check-in and stage transitions.',
      status: 'Approved',
      user: '65f000000000000000000101',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      _id: '65f000000000000000000502',
      fullName: 'Sara Siddiqui',
      email: 'sara.siddiqui@campus.edu',
      phone: '+92 333 7710293',
      eventName: 'Freshman Orientation & Lab Tour',
      eventDate: 'June 02, 2026',
      availability: 'Morning Shift (9:00 AM - 1:30 PM)',
      skills: 'Campus Guide, Photography',
      notes: 'Experienced orientation lead from last semester.',
      status: 'Pending',
      user: '65f000000000000000000103',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
  ],
  notifications: [],
  messages: [
    {
      _id: '65f000000000000000000601',
      conversationId: 'campus-general',
      sender: '65f000000000000000000102',
      recipient: null,
      channel: 'support',
      relatedEntityType: 'general',
      relatedEntityId: '',
      text: 'Welcome to CampusDesk Live Helpdesk. Ask about lost items, maintenance tickets, or upcoming event shifts here.',
      attachment: { url: '', resourceType: '', originalName: '' },
      readBy: ['65f000000000000000000102'],
      createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
  ],
};

export async function ensureSeedEvents() {
  if (!isMongoConnected()) return;
  const count = await CampusEvent.countDocuments();
  if (count === 0) {
    await CampusEvent.insertMany(
      defaultEvents.map(({ _id, ...rest }) => rest)
    );
  }
}

function hydrateMemoryUser(id) {
  if (!id) return null;
  const user = memoryStore.users.find((u) => String(u._id) === String(id));
  if (!user) return null;
  const { passwordHash, resetTokenHash, resetTokenExpires, ...safe } = user;
  return safe;
}

function hydrateItem(item) {
  if (!item) return null;
  const copy = { ...item };
  if (copy.postedBy && typeof copy.postedBy === 'string') {
    copy.postedBy = hydrateMemoryUser(copy.postedBy) || copy.postedBy;
  }
  if (copy.claimedBy && typeof copy.claimedBy === 'string') {
    copy.claimedBy = hydrateMemoryUser(copy.claimedBy) || copy.claimedBy;
  }
  if (copy.submittedBy && typeof copy.submittedBy === 'string') {
    copy.submittedBy = hydrateMemoryUser(copy.submittedBy) || copy.submittedBy;
  }
  if (copy.assignedTo && typeof copy.assignedTo === 'string') {
    copy.assignedTo = hydrateMemoryUser(copy.assignedTo) || copy.assignedTo;
  }
  if (copy.user && typeof copy.user === 'string') {
    copy.user = hydrateMemoryUser(copy.user) || copy.user;
  }
  if (copy.sender && typeof copy.sender === 'string') {
    copy.sender = hydrateMemoryUser(copy.sender) || copy.sender;
  }
  return copy;
}

export const store = {
  users: {
    async findByEmail(email, includePassword = false) {
      if (isMongoConnected()) {
        const q = User.findOne({ email: String(email).toLowerCase().trim() });
        if (includePassword) q.select('+passwordHash');
        return q.lean();
      }
      const user = memoryStore.users.find(
        (u) => u.email.toLowerCase() === String(email).toLowerCase().trim()
      );
      if (!user) return null;
      if (includePassword) return { ...user };
      const { passwordHash, ...rest } = user;
      return rest;
    },

    async findById(id, includePassword = false) {
      if (isMongoConnected()) {
        const q = User.findById(id);
        if (includePassword) q.select('+passwordHash');
        return q.lean();
      }
      const user = memoryStore.users.find((u) => String(u._id) === String(id));
      if (!user) return null;
      if (includePassword) return { ...user };
      const { passwordHash, ...rest } = user;
      return rest;
    },

    async findAll(filter = {}) {
      if (isMongoConnected()) {
        return User.find(filter).sort({ createdAt: -1 }).lean();
      }
      return memoryStore.users
        .filter((u) => (!filter.role ? true : u.role === filter.role))
        .map(({ passwordHash, resetTokenHash, resetTokenExpires, ...rest }) => rest);
    },

    async countAdmins() {
      if (isMongoConnected()) {
        return User.countDocuments({ role: 'admin' });
      }
      return memoryStore.users.filter((u) => u.role === 'admin').length;
    },

    async create(data) {
      if (isMongoConnected()) {
        const doc = await User.create(data);
        return doc.toObject();
      }
      const doc = {
        _id: newObjectId(),
        ...data,
        avatar: data.avatar || { url: '', publicId: '' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryStore.users.push(doc);
      return { ...doc };
    },

    async updateById(id, updates) {
      if (isMongoConnected()) {
        return User.findByIdAndUpdate(id, updates, { new: true }).lean();
      }
      const idx = memoryStore.users.findIndex((u) => String(u._id) === String(id));
      if (idx === -1) return null;
      memoryStore.users[idx] = {
        ...memoryStore.users[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      return { ...memoryStore.users[idx] };
    },

    async findByResetTokenHash(tokenHash) {
      if (isMongoConnected()) {
        return User.findOne({
          resetTokenHash: tokenHash,
          resetTokenExpires: { $gt: new Date() },
        })
          .select('+passwordHash')
          .lean();
      }
      const now = Date.now();
      return (
        memoryStore.users.find(
          (u) =>
            u.resetTokenHash === tokenHash &&
            u.resetTokenExpires &&
            new Date(u.resetTokenExpires).getTime() > now
        ) || null
      );
    },
  },

  lostFound: {
    async findAll(filter = {}) {
      if (isMongoConnected()) {
        return LostFoundItem.find(filter)
          .populate('postedBy', 'name email role avatar department')
          .populate('claimedBy', 'name email role')
          .sort({ createdAt: -1 })
          .lean();
      }
      return memoryStore.lostFoundItems
        .filter((item) => {
          if (filter.type && item.type !== filter.type) return false;
          if (filter.status && item.status !== filter.status) return false;
          if (filter.category && item.category !== filter.category) return false;
          if (filter.postedBy && String(item.postedBy) !== String(filter.postedBy)) return false;
          return true;
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(hydrateItem);
    },

    async findById(id) {
      if (isMongoConnected()) {
        return LostFoundItem.findById(id)
          .populate('postedBy', 'name email role avatar department')
          .populate('claimedBy', 'name email role')
          .lean();
      }
      const item = memoryStore.lostFoundItems.find((i) => String(i._id) === String(id));
      return hydrateItem(item);
    },

    async create(data) {
      if (isMongoConnected()) {
        const doc = await LostFoundItem.create(data);
        return LostFoundItem.findById(doc._id)
          .populate('postedBy', 'name email role avatar department')
          .lean();
      }
      const doc = {
        _id: newObjectId(),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryStore.lostFoundItems.unshift(doc);
      return hydrateItem(doc);
    },

    async updateById(id, updates) {
      if (isMongoConnected()) {
        return LostFoundItem.findByIdAndUpdate(id, updates, { new: true })
          .populate('postedBy', 'name email role avatar department')
          .populate('claimedBy', 'name email role')
          .lean();
      }
      const idx = memoryStore.lostFoundItems.findIndex((i) => String(i._id) === String(id));
      if (idx === -1) return null;
      memoryStore.lostFoundItems[idx] = {
        ...memoryStore.lostFoundItems[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      return hydrateItem(memoryStore.lostFoundItems[idx]);
    },

    async deleteById(id) {
      if (isMongoConnected()) {
        return LostFoundItem.findByIdAndDelete(id).lean();
      }
      const idx = memoryStore.lostFoundItems.findIndex((i) => String(i._id) === String(id));
      if (idx === -1) return null;
      const [removed] = memoryStore.lostFoundItems.splice(idx, 1);
      return removed;
    },
  },

  complaints: {
    async findAll(filter = {}) {
      if (isMongoConnected()) {
        return Complaint.find(filter)
          .populate('submittedBy', 'name email role avatar department')
          .populate('assignedTo', 'name email role')
          .sort({ createdAt: -1 })
          .lean();
      }
      return memoryStore.complaints
        .filter((c) => {
          if (filter.status && c.status !== filter.status) return false;
          if (filter.category && c.category !== filter.category) return false;
          if (filter.submittedBy && String(c.submittedBy) !== String(filter.submittedBy)) return false;
          return true;
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(hydrateItem);
    },

    async findById(id) {
      if (isMongoConnected()) {
        return Complaint.findById(id)
          .populate('submittedBy', 'name email role avatar department')
          .populate('assignedTo', 'name email role')
          .lean();
      }
      const c = memoryStore.complaints.find((item) => String(item._id) === String(id));
      return hydrateItem(c);
    },

    async create(data) {
      if (isMongoConnected()) {
        const doc = await Complaint.create(data);
        return Complaint.findById(doc._id)
          .populate('submittedBy', 'name email role avatar department')
          .lean();
      }
      const doc = {
        _id: newObjectId(),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryStore.complaints.unshift(doc);
      return hydrateItem(doc);
    },

    async updateById(id, updates) {
      if (isMongoConnected()) {
        return Complaint.findByIdAndUpdate(id, updates, { new: true })
          .populate('submittedBy', 'name email role avatar department')
          .populate('assignedTo', 'name email role')
          .lean();
      }
      const idx = memoryStore.complaints.findIndex((c) => String(c._id) === String(id));
      if (idx === -1) return null;
      memoryStore.complaints[idx] = {
        ...memoryStore.complaints[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      return hydrateItem(memoryStore.complaints[idx]);
    },

    async deleteById(id) {
      if (isMongoConnected()) {
        return Complaint.findByIdAndDelete(id).lean();
      }
      const idx = memoryStore.complaints.findIndex((c) => String(c._id) === String(id));
      if (idx === -1) return null;
      const [removed] = memoryStore.complaints.splice(idx, 1);
      return removed;
    },
  },

  volunteers: {
    async findAll(filter = {}) {
      if (isMongoConnected()) {
        return Volunteer.find(filter)
          .populate('user', 'name email role avatar department')
          .sort({ createdAt: -1 })
          .lean();
      }
      return memoryStore.volunteers
        .filter((v) => {
          if (filter.user && String(v.user) !== String(filter.user)) return false;
          if (filter.status && v.status !== filter.status) return false;
          if (filter.eventName && v.eventName !== filter.eventName) return false;
          return true;
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(hydrateItem);
    },

    async findById(id) {
      if (isMongoConnected()) {
        return Volunteer.findById(id)
          .populate('user', 'name email role avatar department')
          .lean();
      }
      const v = memoryStore.volunteers.find((item) => String(item._id) === String(id));
      return hydrateItem(v);
    },

    async create(data) {
      if (isMongoConnected()) {
        const doc = await Volunteer.create(data);
        return Volunteer.findById(doc._id)
          .populate('user', 'name email role avatar department')
          .lean();
      }
      const doc = {
        _id: newObjectId(),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryStore.volunteers.unshift(doc);
      return hydrateItem(doc);
    },

    async updateById(id, updates) {
      if (isMongoConnected()) {
        return Volunteer.findByIdAndUpdate(id, updates, { new: true })
          .populate('user', 'name email role avatar department')
          .lean();
      }
      const idx = memoryStore.volunteers.findIndex((v) => String(v._id) === String(id));
      if (idx === -1) return null;
      memoryStore.volunteers[idx] = {
        ...memoryStore.volunteers[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      return hydrateItem(memoryStore.volunteers[idx]);
    },

    async deleteById(id) {
      if (isMongoConnected()) {
        return Volunteer.findByIdAndDelete(id).lean();
      }
      const idx = memoryStore.volunteers.findIndex((v) => String(v._id) === String(id));
      if (idx === -1) return null;
      const [removed] = memoryStore.volunteers.splice(idx, 1);
      return removed;
    },
  },

  events: {
    async findAll() {
      if (isMongoConnected()) {
        await ensureSeedEvents();
        return CampusEvent.find().sort({ createdAt: -1 }).lean();
      }
      return [...memoryStore.campusEvents];
    },

    async create(data) {
      if (isMongoConnected()) {
        const doc = await CampusEvent.create(data);
        return doc.toObject();
      }
      const doc = {
        _id: newObjectId(),
        ...data,
        createdAt: new Date().toISOString(),
      };
      memoryStore.campusEvents.unshift(doc);
      return doc;
    },
  },

  notifications: {
    async findByUser(userId) {
      if (isMongoConnected()) {
        return Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(50).lean();
      }
      return memoryStore.notifications
        .filter((n) => String(n.user) === String(userId))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 50);
    },

    async create(data) {
      if (isMongoConnected()) {
        const doc = await Notification.create(data);
        return doc.toObject();
      }
      const doc = {
        _id: newObjectId(),
        ...data,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      memoryStore.notifications.unshift(doc);
      return { ...doc };
    },

    async markRead(id, userId) {
      if (isMongoConnected()) {
        return Notification.findOneAndUpdate(
          { _id: id, user: userId },
          { isRead: true },
          { new: true }
        ).lean();
      }
      const item = memoryStore.notifications.find(
        (n) => String(n._id) === String(id) && String(n.user) === String(userId)
      );
      if (!item) return null;
      item.isRead = true;
      return { ...item };
    },

    async markAllRead(userId) {
      if (isMongoConnected()) {
        await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
        return true;
      }
      for (const n of memoryStore.notifications) {
        if (String(n.user) === String(userId)) {
          n.isRead = true;
        }
      }
      return true;
    },
  },

  messages: {
    async findByConversation(conversationId) {
      if (isMongoConnected()) {
        return Message.find({ conversationId })
          .populate('sender', 'name email role avatar')
          .populate('recipient', 'name email role')
          .sort({ createdAt: 1 })
          .limit(200)
          .lean();
      }
      return memoryStore.messages
        .filter((m) => m.conversationId === conversationId)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map(hydrateItem);
    },

    async listConversationsForUser(userId, role) {
      if (isMongoConnected()) {
        const query =
          role === 'admin' || role === 'staff'
            ? {}
            : {
                $or: [
                  { conversationId: 'campus-general' },
                  { sender: userId },
                  { recipient: userId },
                  { conversationId: `support-${userId}` },
                ],
              };
        const msgs = await Message.find(query)
          .populate('sender', 'name email role avatar')
          .sort({ createdAt: -1 })
          .lean();

        const map = new Map();
        for (const m of msgs) {
          if (!map.has(m.conversationId)) {
            map.set(m.conversationId, m);
          }
        }
        return Array.from(map.values());
      }

      const relevant = memoryStore.messages.filter((m) => {
        if (role === 'admin' || role === 'staff') return true;
        return (
          m.conversationId === 'campus-general' ||
          String(m.sender) === String(userId) ||
          String(m.recipient) === String(userId) ||
          m.conversationId === `support-${userId}`
        );
      });

      const map = new Map();
      const sorted = [...relevant].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      for (const m of sorted) {
        if (!map.has(m.conversationId)) {
          map.set(m.conversationId, hydrateItem(m));
        }
      }
      return Array.from(map.values());
    },

    async create(data) {
      if (isMongoConnected()) {
        const doc = await Message.create(data);
        return Message.findById(doc._id)
          .populate('sender', 'name email role avatar')
          .populate('recipient', 'name email role')
          .lean();
      }
      const doc = {
        _id: newObjectId(),
        ...data,
        createdAt: new Date().toISOString(),
      };
      memoryStore.messages.push(doc);
      return hydrateItem(doc);
    },
  },
};

export function createResetToken() {
  const raw = crypto.randomBytes(24).toString('hex');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  return { raw, hash };
}
