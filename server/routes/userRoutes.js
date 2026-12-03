const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect, requirePermission } = require('../middleware/authMiddleware');

router.get('/', protect, requirePermission('manage_users', 'manage_assignments', 'view_assets'), getUsers);
router.get('/:id', protect, requirePermission('manage_users', 'manage_assignments', 'view_assets'), getUserById);
router.post('/', protect, requirePermission('manage_users'), createUser);
router.put('/:id', protect, requirePermission('manage_users'), updateUser);
router.delete('/:id', protect, requirePermission('manage_users'), deleteUser);

module.exports = router;