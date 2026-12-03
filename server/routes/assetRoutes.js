const express = require('express');
const router = express.Router();
const {
  getAssets,
  getMyAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
} = require('../controllers/assetController');
const { protect, requirePermission } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/my-assets', protect, getMyAssets);
router.get('/', protect, requirePermission('view_assets', 'manage_assets'), getAssets);
router.get('/:id', protect, requirePermission('view_assets', 'manage_assets'), getAssetById);
router.post('/', protect, requirePermission('manage_assets'), upload.single('receipt'), createAsset);
router.put('/:id', protect, requirePermission('manage_assets'), upload.single('receipt'), updateAsset);
router.delete('/:id', protect, requirePermission('manage_assets'), deleteAsset);

module.exports = router;