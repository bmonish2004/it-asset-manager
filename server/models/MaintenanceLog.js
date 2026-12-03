const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema(
  {
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
    issueDescription: { type: String, required: true },
    vendor: { type: String, default: 'Internal IT' },
    cost: { type: Number, default: 0 },
    startDate: { type: Date, default: Date.now },
    completionDate: { type: Date },
    status: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Completed'],
      default: 'In Progress',
    },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MaintenanceLog', maintenanceLogSchema);