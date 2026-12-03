const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema(
  {
    branchCode: { type: String, trim: true, uppercase: true }, // e.g., CHN-HQ, MUM-01
    name: { type: String, required: true, trim: true },        // e.g., Chennai Headquarters
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    isHeadquarters: { type: Boolean, default: false },
  },
  { _id: true }
);

const companySchema = new mongoose.Schema(
  {
    groupName: { type: String, default: 'Seapol Group of Companies', trim: true },
    companyCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, unique: true, trim: true },
    headquarters: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    contactEmail: { type: String, default: '', trim: true },
    contactPhone: { type: String, default: '', trim: true },
    branches: [branchSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);