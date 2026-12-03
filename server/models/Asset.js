const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    assetTag: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null, index: true },
    companyName: { type: String, trim: true, default: '' },
    branch: { type: String, trim: true, default: '' },
    brand: { type: String, required: true, trim: true },
    model: { type: String, default: '', trim: true },
    serialNumber: { type: String, required: true, unique: true, trim: true },
    productNumber: { type: String, trim: true, default: '' },
    receiptUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Available', 'Assigned', 'In Repair', 'Retired'],
      default: 'Available',
    },
    purchaseDate: { type: Date, required: true },
    purchaseCost: { type: Number, default: 0 },
    warrantyExpiry: { type: Date, required: true },
    specs: { type: String, default: '' },
    notes: { type: String, default: '' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asset', assetSchema);