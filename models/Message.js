import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    conversationId: { type: String, required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    channel: { type: String, enum: ['support', 'direct'], default: 'support' },
    relatedEntityType: { type: String, enum: ['lost_found', 'complaint', 'general'], default: 'general' },
    relatedEntityId: { type: String, default: '' },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    attachment: {
      url: { type: String, default: '' },
      resourceType: { type: String, default: '' },
      originalName: { type: String, default: '' },
    },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
