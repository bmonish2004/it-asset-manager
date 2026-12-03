const express = require('express');
const router = express.Router();
const {
  getAssignments,
  checkOutAsset,
  checkInAsset,
  uploadSignedCopy,
} = require('../controllers/assignmentController');
const { protect, requirePermission } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', protect, requirePermission('manage_assignments', 'view_assets'), getAssignments);
router.post('/checkout', protect, requirePermission('manage_assignments'), upload.single('signedCopy'), checkOutAsset);
router.put('/checkin/:id', protect, requirePermission('manage_assignments'), checkInAsset);
router.put('/:id/signed-copy', protect, requirePermission('manage_assignments'), upload.single('signedCopy'), uploadSignedCopy);

module.exports = router;