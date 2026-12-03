const mongoose = require('mongoose');
const Asset = require('../models/Asset');
const Ticket = require('../models/Ticket');
const MaintenanceLog = require('../models/MaintenanceLog');

// @desc    Get dashboard KPI stats and chart data (optionally filtered by company)
// @route   GET /api/dashboard/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const { company } = req.query;
    const now = new Date();
    const in60Days = new Date();
    in60Days.setDate(now.getDate() + 60);

    const assetFilter = {};
    const aggregateMatch = {};
    let ticketFilter = { status: { $in: ['Open', 'In Progress'] } };
    let maintenanceFilter = {};

    if (company && mongoose.Types.ObjectId.isValid(company)) {
      const companyObjId = new mongoose.Types.ObjectId(company);
      assetFilter.company = companyObjId;
      aggregateMatch.company = companyObjId;

      const companyAssetIds = await Asset.find({ company: companyObjId }).distinct('_id');
      ticketFilter.asset = { $in: companyAssetIds };
      maintenanceFilter.asset = { $in: companyAssetIds };
    }

    const [
      totalAssets,
      assignedAssets,
      availableAssets,
      inRepairAssets,
      expiringWarranties,
      openTickets,
      categoryBreakdown,
    ] = await Promise.all([
      Asset.countDocuments(assetFilter),
      Asset.countDocuments({ ...assetFilter, status: 'Assigned' }),
      Asset.countDocuments({ ...assetFilter, status: 'Available' }),
      Asset.countDocuments({ ...assetFilter, status: 'In Repair' }),
      Asset.countDocuments({
        ...assetFilter,
        warrantyExpiry: { $lte: in60Days },
        status: { $ne: 'Retired' },
      }),
      Ticket.countDocuments(ticketFilter),
      Asset.aggregate([
        { $match: aggregateMatch },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const recentMaintenance = await MaintenanceLog.find(maintenanceFilter)
      .populate('asset', 'assetTag name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      kpis: {
        totalAssets,
        assignedAssets,
        availableAssets,
        inRepairAssets,
        expiringWarranties,
        openTickets,
      },
      categoryBreakdown,
      recentMaintenance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};