import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    resourceType: { type: String, enum: ['image', 'pdf', ''], default: '' },
    originalName: { type: String, default: '' },
    format: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
  },
  { _id: false }
);

const lostFoundItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    type: { type: String, enum: ['lost', 'found'], required: true },
    category: {
      type: String,
      enum: ['Electronics', 'Documents & IDs', 'Bags & Accessories', 'Keys & Wallet', 'Books & Notes', 'Other'],
      default: 'Other',
    },
    location: { type: String, trim: true, default: 'Main Campus' },
    dateOccurred: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['Pending', 'Found', 'Claimed'],
      default: 'Pending',
    },
    attachment: { type: attachmentSchema, default: () => ({}) },
    keywords: [{ type: String }],
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const LostFoundItem =
  mongoose.models.LostFoundItem || mongoose.model('LostFoundItem', lostFoundItemSchema);
