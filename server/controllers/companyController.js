const Company = require('../models/Company');
const Asset = require('../models/Asset');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// @desc    Get all companies with live asset & employee counts
// @route   GET /api/companies
exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ name: 1 }).lean();

    const enriched = await Promise.all(
      companies.map(async (comp) => {
        const [assetCount, assignedCount, employeeCount] = await Promise.all([
          Asset.countDocuments({ company: comp._id }),
          Asset.countDocuments({ company: comp._id, status: 'Assigned' }),
          User.countDocuments({ company: comp._id }),
        ]);
        return { ...comp, assetCount, assignedCount, employeeCount };
      })
    );

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single company details + its assets + its employees
// @route   GET /api/companies/:id
exports.getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });

    const [assets, employees] = await Promise.all([
      Asset.find({ company: company._id })
        .populate('assignedTo', 'name employeeId email department')
        .sort({ createdAt: -1 }),
      User.find({ company: company._id }).select('-password').sort({ name: 1 }),
    ]);

    res.json({ company, assets, employees });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new company
// @route   POST /api/companies
exports.createCompany = async (req, res) => {
  try {
    const count = await Company.countDocuments();
    const companyCode = req.body.companyCode || `CMP-${String(count + 1).padStart(3, '0')}`;
    const company = await Company.create({ ...req.body, companyCode });

    await AuditLog.create({
      entityType: 'Company',
      entityId: company._id,
      entityName: `${company.name} (${company.companyCode})`,
      action: 'Created',
      company: company._id,
      performedBy: req.user._id,
      details: `Company created under ${company.groupName}. HQ: ${company.headquarters || 'N/A'}. Branches: ${company.branches?.length || 0}.`,
      snapshot: company.toObject(),
    });

    res.status(201).json(company);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update company & branches
// @route   PUT /api/companies/:id
exports.updateCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!company) return res.status(404).json({ message: 'Company not found' });

    await AuditLog.create({
      entityType: 'Company',
      entityId: company._id,
      entityName: `${company.name} (${company.companyCode})`,
      action: 'Updated',
      company: company._id,
      performedBy: req.user._id,
      details: `Company details or branches updated. Total branches: ${company.branches?.length || 0}.`,
      snapshot: company.toObject(),
    });

    res.json(company);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete company (logged in AuditLog with full snapshot)
// @route   DELETE /api/companies/:id
exports.deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });

    await AuditLog.create({
      entityType: 'Company',
      entityId: company._id,
      entityName: `${company.name} (${company.companyCode})`,
      action: 'Deleted',
      company: null,
      performedBy: req.user._id,
      details: `Company "${company.name}" was deleted. Full record preserved in audit snapshot.`,
      snapshot: company.toObject(),
    });

    await Company.findByIdAndDelete(req.params.id);
    res.json({ message: 'Company deleted and recorded in audit log' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};