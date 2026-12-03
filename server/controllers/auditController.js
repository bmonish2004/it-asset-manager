const AuditLog = require('../models/AuditLog');

// @desc    Get global audit logs (including deleted records & snapshots)
// @route   GET /api/audit
exports.getAuditLogs = async (req, res) => {
  try {
    const { search, entityType, action, company } = req.query;
    const query = {};

    if (entityType) query.entityType = entityType;
    if (action) query.action = action;
    if (company) query.company = company;
    if (search) {
      query.$or = [
        { entityName: { $regex: search, $options: 'i' } },
        { details: { $regex: search, $options: 'i' } },
        { branch: { $regex: search, $options: 'i' } },
      ];
    }

    const logs = await AuditLog.find(query)
      .populate('performedBy', 'name email employeeId role')
      .populate('company', 'companyCode name')
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};