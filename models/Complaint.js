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

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    category: {
      type: String,
      enum: ['Internet', 'Electricity', 'Water', 'Maintenance', 'Cleanliness', 'Security', 'Other'],
      required: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 2500 },
    location: { type: String, trim: true, default: 'Block A' },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Submitted', 'In Progress', 'Resolved'],
      default: 'Submitted',
    },
    resolutionNotes: { type: String, trim: true, default: '' },
    attachment: { type: attachmentSchema, default: () => ({}) },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const Complaint =
  mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
