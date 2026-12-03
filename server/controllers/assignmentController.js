const Assignment = require('../models/Assignment');
const Asset = require('../models/Asset');
const AssetHistory = require('../models/AssetHistory');
const AuditLog = require('../models/AuditLog');

// @desc    Get all assignments (with full details for Handover PDF forms)
// @route   GET /api/assignments
exports.getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate({
        path: 'asset',
        select: 'assetTag name category brand model serialNumber productNumber specs status company branch',
        populate: { path: 'company', select: 'name companyCode headquarters' },
      })
      .populate('assignedTo', 'name email department employeeId branch')
      .populate('assignedBy', 'name department')
      .sort({ createdAt: -1 });

    const validAssignments = assignments.filter((a) => a.asset !== null);
    res.json(validAssignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check-out an available asset to a user (with optional signed copy)
// @route   POST /api/assignments/checkout
exports.checkOutAsset = async (req, res) => {
  try {
    const { assetId, userId, conditionOnOut, mobileNumber, notes } = req.body;

    const asset = await Asset.findById(assetId);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    if (asset.status !== 'Available') {
      return res.status(400).json({ message: `Asset is currently ${asset.status}` });
    }

    const assignment = await Assignment.create({
      asset: assetId,
      assignedTo: userId,
      assignedBy: req.user._id,
      conditionOnOut: conditionOnOut || 'Good',
      mobileNumber: mobileNumber || '',
      signedCopyUrl: req.file ? `/uploads/${req.file.filename}` : '',
      notes: notes || '',
      status: 'Active',
    });

    asset.status = 'Assigned';
    asset.assignedTo = userId;
    await asset.save();

    try {
      await Promise.all([
        AssetHistory.create({
          asset: asset._id,
          company: asset.company || null,
          action: 'Assigned',
          performedBy: req.user._id,
          targetUser: userId,
          details: `Checked out in ${conditionOnOut || 'Good'} condition. ${notes || ''}`.trim(),
        }),
        AuditLog.create({
          entityType: 'Assignment',
          entityId: assignment._id,
          entityName: `${asset.assetTag} — ${asset.name}`,
          action: 'Assigned',
          company: asset.company || null,
          branch: asset.branch || '',
          performedBy: req.user._id,
          details: `Asset checked out in ${conditionOnOut || 'Good'} condition.${req.file ? ' Signed handover copy attached.' : ''}`,
          snapshot: assignment.toObject(),
        }),
      ]);
    } catch (logErr) {
      console.error('History/Audit log error (checkout):', logErr.message);
    }

    res.status(201).json(assignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Upload or replace signed handover copy for an assignment
// @route   PUT /api/assignments/:id/signed-copy
exports.uploadSignedCopy = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PDF or Image file to upload.' });
    }

    const assignment = await Assignment.findById(req.params.id).populate('asset', 'assetTag name company branch');
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    assignment.signedCopyUrl = `/uploads/${req.file.filename}`;
    await assignment.save();

    try {
      await AuditLog.create({
        entityType: 'Assignment',
        entityId: assignment._id,
        entityName: assignment.asset ? `${assignment.asset.assetTag} — ${assignment.asset.name}` : 'Assignment',
        action: 'Updated',
        company: assignment.asset?.company || null,
        branch: assignment.asset?.branch || '',
        performedBy: req.user._id,
        details: `Signed handover form uploaded (${req.file.originalname}).`,
        snapshot: assignment.toObject(),
      });
    } catch (logErr) {
      console.error('Audit log error (signed copy):', logErr.message);
    }

    res.json(assignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Check-in a returned asset
// @route   PUT /api/assignments/checkin/:id
exports.checkInAsset = async (req, res) => {
  try {
    const { conditionOnIn, assetStatus, notes } = req.body;

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (assignment.status === 'Returned') {
      return res.status(400).json({ message: 'Asset already checked in' });
    }

    assignment.status = 'Returned';
    assignment.checkInDate = new Date();
    assignment.conditionOnIn = conditionOnIn || 'Good';
    if (notes) assignment.notes = notes;
    await assignment.save();

    const asset = await Asset.findById(assignment.asset);
    if (asset) {
      asset.status = assetStatus || 'Available';
      asset.assignedTo = null;
      await asset.save();

      try {
        await Promise.all([
          AssetHistory.create({
            asset: asset._id,
            company: asset.company || null,
            action: 'Returned',
            performedBy: req.user._id,
            targetUser: assignment.assignedTo,
            details: `Returned in ${conditionOnIn || 'Good'} condition. Status set to ${asset.status}.`,
          }),
          AuditLog.create({
            entityType: 'Assignment',
            entityId: assignment._id,
            entityName: `${asset.assetTag} — ${asset.name}`,
            action: 'Returned',
            company: asset.company || null,
            branch: asset.branch || '',
            performedBy: req.user._id,
            details: `Asset returned in ${conditionOnIn || 'Good'} condition. Status set to ${asset.status}.`,
            snapshot: assignment.toObject(),
          }),
        ]);
      } catch (logErr) {
        console.error('History/Audit log error (checkin):', logErr.message);
      }
    }

    res.json(assignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};