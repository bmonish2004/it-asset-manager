const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    entityType: {
      type: String,
      enum: ['Asset', 'Employee', 'Company', 'Assignment', 'Ticket', 'Maintenance'],
      required: true,
      index: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId, index: true },
    entityName: { type: String, required: true }, // e.g., "IT-LPT-001 — Dell Latitude"
    action: {
      type: String,
      enum: ['Created', 'Updated', 'Deleted', 'Assigned', 'Returned', 'Maintenance'],
      required: true,
      index: true,
    },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null, index: true },
    branch: { type: String, default: '' },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    details: { type: String, default: '' },
    snapshot: { type: mongoose.Schema.Types.Mixed, default: null }, // Preserves full data of deleted/edited records
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);