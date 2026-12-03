const express = require('express');
const router = express.Router();
const {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
} = require('../controllers/companyController');
const { protect, requirePermission } = require('../middleware/authMiddleware');

router.get('/', protect, getCompanies);
router.get('/:id', protect, getCompanyById);
router.post('/', protect, requirePermission('manage_assets', 'manage_users'), createCompany);
router.put('/:id', protect, requirePermission('manage_assets', 'manage_users'), updateCompany);
router.delete('/:id', protect, requirePermission('manage_assets', 'manage_users'), deleteCompany);

module.exports = router;