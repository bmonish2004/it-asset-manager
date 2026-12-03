const MaintenanceLog = require('../models/MaintenanceLog');
const Asset = require('../models/Asset');

// @desc    Get all maintenance logs
// @route   GET /api/maintenance
exports.getMaintenanceLogs = async (req, res) => {
  try {
    const logs = await MaintenanceLog.find()
      .populate('asset', 'assetTag name category serialNumber')
      .sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create maintenance log & set asset status to In Repair
// @route   POST /api/maintenance
exports.createMaintenanceLog = async (req, res) => {
  try {
    const log = await MaintenanceLog.create(req.body);

    if (req.body.status !== 'Completed') {
      await Asset.findByIdAndUpdate(req.body.asset, { status: 'In Repair' });
    }

    res.status(201).json(log);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update maintenance log
// @route   PUT /api/maintenance/:id
exports.updateMaintenanceLog = async (req, res) => {
  try {
    const log = await MaintenanceLog.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!log) return res.status(404).json({ message: 'Maintenance log not found' });

    if (req.body.status === 'Completed') {
      await Asset.findByIdAndUpdate(log.asset, { status: 'Available' });
    }

    res.json(log);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get assets with warranties expiring within X days (default 90)
// @route   GET /api/maintenance/warranty-alerts
exports.getWarrantyAlerts = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 90;
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    const expiringAssets = await Asset.find({
      warrantyExpiry: { $lte: futureDate },
      status: { $ne: 'Retired' },
    })
      .populate('assignedTo', 'name email')
      .sort({ warrantyExpiry: 1 });

    res.json(expiringAssets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};