const User = require('../models/User');
const Asset = require('../models/Asset');
const AssetHistory = require('../models/AssetHistory');
const AuditLog = require('../models/AuditLog');

// @desc    Get all users/employees (with optional search & filters)
// @route   GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const { search, company, role, isActive } = req.query;
    const query = {};

    if (company) query.company = company;
    if (role) query.role = role;
    if (isActive === 'true') query.isActive = true;
    if (isActive === 'false') query.isActive = false;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { branch: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .populate('company', 'companyCode name')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single employee by ID with their assigned assets & history
// @route   GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('company', 'companyCode name headquarters location');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [currentAssets, history] = await Promise.all([
      Asset.find({ assignedTo: user._id }).populate('company', 'name'),
      AssetHistory.find({ targetUser: user._id })
        .populate('asset', 'assetTag name category')
        .populate('performedBy', 'name')
        .sort({ createdAt: -1 }),
    ]);

    res.json({ user, currentAssets, history });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new user/employee
// @route   POST /api/users
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, employeeId, company, branch, permissions } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({
      name,
      email,
      password,
      role,
      department,
      employeeId: employeeId || undefined,
      company: company || null,
      branch: branch || '',
      permissions: role === 'admin' ? User.ALL_PERMISSIONS : permissions,
    });

    const userSafe = user.toObject();
    delete userSafe.password;

    await AuditLog.create({
      entityType: 'Employee',
      entityId: user._id,
      entityName: `${user.name}${user.employeeId ? ` (${user.employeeId})` : ''}`,
      action: 'Created',
      company: user.company || null,
      branch: user.branch || '',
      performedBy: req.user._id,
      details: `Created ${user.role.toUpperCase()} account (${user.email}, Dept: ${user.department}).`,
      snapshot: userSafe,
    });

    res.status(201).json(userSafe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update user/employee
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, role, department, employeeId, company, branch, permissions, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (role) user.role = role;
    if (department) user.department = department;
    if (employeeId !== undefined) user.employeeId = employeeId || undefined;
    if (company !== undefined) user.company = company || null;
    if (branch !== undefined) user.branch = branch || '';
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (permissions) {
      user.permissions = user.role === 'admin' ? User.ALL_PERMISSIONS : permissions;
    }

    await user.save();
    const userSafe = user.toObject();
    delete userSafe.password;

    await AuditLog.create({
      entityType: 'Employee',
      entityId: user._id,
      entityName: `${user.name}${user.employeeId ? ` (${user.employeeId})` : ''}`,
      action: 'Updated',
      company: user.company || null,
      branch: user.branch || '',
      performedBy: req.user._id,
      details: `Updated employee details/access (${user.role.toUpperCase()}, Active: ${user.isActive}).`,
      snapshot: userSafe,
    });

    res.json(userSafe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete user/employee (preserved in AuditLog snapshot)
// @route   DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('company', 'name companyCode');
    if (!user) return res.status(404).json({ message: 'User not found' });

    await AuditLog.create({
      entityType: 'Employee',
      entityId: user._id,
      entityName: `${user.name}${user.employeeId ? ` (${user.employeeId})` : ''}`,
      action: 'Deleted',
      company: user.company?._id || null,
      branch: user.branch || '',
      performedBy: req.user._id,
      details: `Employee ${user.name} (${user.email}) was deleted. Full record preserved in audit snapshot.`,
      snapshot: user.toObject(),
    });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Employee deleted and recorded in audit log' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};