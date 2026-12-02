import mongoose from 'mongoose';

const volunteerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    eventName: { type: String, required: true, trim: true, maxlength: 140 },
    eventDate: { type: String, trim: true, default: '' },
    availability: { type: String, required: true, trim: true, maxlength: 200 },
    skills: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Completed', 'Declined'],
      default: 'Pending',
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Volunteer =
  mongoose.models.Volunteer || mongoose.model('Volunteer', volunteerSchema);
