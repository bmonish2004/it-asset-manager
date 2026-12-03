const express = require('express');
const router = express.Router();
const {
  getMaintenanceLogs,
  createMaintenanceLog,
  updateMaintenanceLog,
  getWarrantyAlerts,
} = require('../controllers/maintenanceController');
const { protect, requirePermission } = require('../middleware/authMiddleware');

router.get('/', protect, requirePermission('view_alerts', 'manage_maintenance'), getMaintenanceLogs);
router.post('/', protect, requirePermission('manage_maintenance'), createMaintenanceLog);
router.put('/:id', protect, requirePermission('manage_maintenance'), updateMaintenanceLog);
router.get('/warranty-alerts', protect, requirePermission('view_alerts', 'manage_maintenance'), getWarrantyAlerts);

module.exports = router;