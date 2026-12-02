import mongoose from 'mongoose';

const campusEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    date: { type: String, required: true },
    location: { type: String, required: true },
    slotsTotal: { type: Number, default: 25 },
    category: { type: String, default: 'Tech & Hackathon' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

export const CampusEvent =
  mongoose.models.CampusEvent || mongoose.model('CampusEvent', campusEventSchema);
