const Asset = require('../models/Asset');
const AssetHistory = require('../models/AssetHistory');
const Assignment = require('../models/Assignment');
const AuditLog = require('../models/AuditLog');

// @desc    Get all assets (with optional search & filters)
// @route   GET /api/assets
exports.getAssets = async (req, res) => {
  try {
    const { search, category, status, company, branch } = req.query;
    const query = {};

    if (category) query.category = category;
    if (status) query.status = status;
    if (company) query.company = company;
    if (branch) query.branch = { $regex: branch, $options: 'i' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { assetTag: { $regex: search, $options: 'i' } },
        { serialNumber: { $regex: search, $options: 'i' } },
        { productNumber: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { branch: { $regex: search, $options: 'i' } },
      ];
    }

    const assets = await Asset.find(query)
      .populate('assignedTo', 'name employeeId email department')
      .populate('company', 'companyCode name headquarters location')
      .sort({ createdAt: -1 });

    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assets assigned to the logged-in user
// @route   GET /api/assets/my-assets
exports.getMyAssets = async (req, res) => {
  try {
    const assets = await Asset.find({ assignedTo: req.user._id })
      .populate('company', 'companyCode name')
      .sort({ createdAt: -1 });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single asset by ID + full history + previous users
// @route   GET /api/assets/:id
exports.getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id)
      .populate('assignedTo', 'name employeeId email department branch')
      .populate('company', 'companyCode name headquarters location branches');
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    const [history, assignments] = await Promise.all([
      AssetHistory.find({ asset: asset._id })
        .populate('performedBy', 'name email')
        .populate('targetUser', 'name employeeId email')
        .sort({ createdAt: -1 }),
      Assignment.find({ asset: asset._id })
        .populate('assignedTo', 'name employeeId email department branch')
        .populate('assignedBy', 'name')
        .sort({ checkOutDate: -1 }),
    ]);

    res.json({ asset, history, assignments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new asset
// @route   POST /api/assets
exports.createAsset = async (req, res) => {
  try {
    const assetData = { ...req.body };
    if (!assetData.company) assetData.company = null;
    if (req.file) {
      assetData.receiptUrl = `/uploads/${req.file.filename}`;
    }

    const asset = await Asset.create(assetData);

    await Promise.all([
      AssetHistory.create({
        asset: asset._id,
        company: asset.company || null,
        action: 'Created',
        performedBy: req.user._id,
        details: `Asset ${asset.assetTag} (${asset.name}) added to inventory.`,
      }),
      AuditLog.create({
        entityType: 'Asset',
        entityId: asset._id,
        entityName: `${asset.assetTag} — ${asset.name}`,
        action: 'Created',
        company: asset.company || null,
        branch: asset.branch || '',
        performedBy: req.user._id,
        details: `Added ${asset.category} (${asset.brand} ${asset.model}, S/N: ${asset.serialNumber}).`,
        snapshot: asset.toObject(),
      }),
    ]);

    res.status(201).json(asset);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update asset
// @route   PUT /api/assets/:id
exports.updateAsset = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.company === '') updateData.company = null;
    if (req.file) {
      updateData.receiptUrl = `/uploads/${req.file.filename}`;
    }

    const asset = await Asset.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    await Promise.all([
      AssetHistory.create({
        asset: asset._id,
        company: asset.company || null,
        action: 'Updated',
        performedBy: req.user._id,
        details: `Asset details updated.`,
      }),
      AuditLog.create({
        entityType: 'Asset',
        entityId: asset._id,
        entityName: `${asset.assetTag} — ${asset.name}`,
        action: 'Updated',
        company: asset.company || null,
        branch: asset.branch || '',
        performedBy: req.user._id,
        details: `Updated asset record (${asset.category}, Status: ${asset.status}).`,
        snapshot: asset.toObject(),
      }),
    ]);

    res.json(asset);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete asset (preserved in AuditLog snapshot)
// @route   DELETE /api/assets/:id
exports.deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id)
      .populate('company', 'name companyCode')
      .populate('assignedTo', 'name employeeId email');
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    await AuditLog.create({
      entityType: 'Asset',
      entityId: asset._id,
      entityName: `${asset.assetTag} — ${asset.name}`,
      action: 'Deleted',
      company: asset.company?._id || null,
      branch: asset.branch || '',
      performedBy: req.user._id,
      details: `Asset ${asset.assetTag} (${asset.name}, S/N: ${asset.serialNumber}) was deleted. Full record preserved in audit snapshot.`,
      snapshot: asset.toObject(),
    });

    await Asset.findByIdAndDelete(req.params.id);
    res.json({ message: 'Asset deleted and recorded in audit log' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};