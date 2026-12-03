const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    checkOutDate: { type: Date, default: Date.now },
    checkInDate: { type: Date, default: null },
    conditionOnOut: { type: String, default: 'Good' },
    conditionOnIn: { type: String, default: '' },
    mobileNumber: { type: String, trim: true, default: '' },
    signedCopyUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Returned'], default: 'Active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assignment', assignmentSchema);