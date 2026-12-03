const Ticket = require('../models/Ticket');

// @desc    Get tickets (Admins/Managers see all; others see their own)
// @route   GET /api/tickets
exports.getTickets = async (req, res) => {
  try {
    const canManage =
      req.user.role === 'admin' || req.user.permissions.includes('manage_tickets');

    const query = canManage ? {} : { requestedBy: req.user._id };

    const tickets = await Ticket.find(query)
      .populate('asset', 'assetTag name')
      .populate('requestedBy', 'name email department')
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a hardware/repair ticket
// @route   POST /api/tickets
exports.createTicket = async (req, res) => {
  try {
    const count = await Ticket.countDocuments();
    const ticketNumber = `TKT-${String(count + 1001)}`;

    const ticket = await Ticket.create({
      ...req.body,
      ticketNumber,
      requestedBy: req.user._id,
    });

    res.status(201).json(ticket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update ticket status / resolution
// @route   PUT /api/tickets/:id
exports.updateTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.json(ticket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};