const mongoose = require('mongoose');

const assetHistorySchema = new mongoose.Schema(
  {
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', index: true },
    action: {
      type: String,
      enum: ['Created', 'Updated', 'Assigned', 'Returned', 'Maintenance', 'Retired'],
      required: true,
    },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // Employee involved
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssetHistory', assetHistorySchema);