const mongoose = require('mongoose');

const dropdownOptionSchema = new mongoose.Schema(
  {
    categories: {
      type: [String],
      default: ['Laptop', 'Desktop', 'Monitor', 'Server', 'Networking', 'Peripheral', 'Mobile'],
    },
    companies: {
      type: [String],
      default: ['Company A', 'Company B', 'Company C', 'Company D', 'Company E'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DropdownOption', dropdownOptionSchema);