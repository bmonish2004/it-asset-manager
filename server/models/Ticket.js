const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true },
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', default: null },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['New Hardware', 'Repair', 'Replacement', 'Other'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Open',
    },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    resolutionNotes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);