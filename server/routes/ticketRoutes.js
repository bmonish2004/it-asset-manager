const express = require('express');
const router = express.Router();
const { getTickets, createTicket, updateTicket } = require('../controllers/ticketController');
const { protect, requirePermission } = require('../middleware/authMiddleware');

router.get('/', protect, requirePermission('view_tickets', 'manage_tickets'), getTickets);
router.post('/', protect, requirePermission('create_tickets', 'manage_tickets'), createTicket);
router.put('/:id', protect, requirePermission('manage_tickets'), updateTicket);

module.exports = router;