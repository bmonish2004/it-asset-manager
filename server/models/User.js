const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ALL_PERMISSIONS = [
  'view_assets',
  'manage_assets',
  'manage_assignments',
  'view_tickets',
  'create_tickets',
  'manage_tickets',
  'view_alerts',
  'manage_maintenance',
  'export_reports',
  'manage_users',
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    employeeId: { type: String, unique: true, sparse: true, trim: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null, index: true },
    branch: { type: String, trim: true, default: '' },
    role: { type: String, enum: ['admin', 'hr', 'employee'], default: 'employee' },
    department: { type: String, default: 'General' },
    permissions: { type: [String], default: ['view_tickets', 'create_tickets'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.statics.ALL_PERMISSIONS = ALL_PERMISSIONS;

module.exports = mongoose.model('User', userSchema);