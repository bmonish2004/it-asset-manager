const express = require('express');
const router = express.Router();
const { setupAdmin, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/setup-admin', setupAdmin);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

module.exports = router;