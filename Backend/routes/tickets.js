const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  raiseTicket,
  getTickets,
  resolveTicket
} = require('../controllers/tickets');

// @desc    Raise a support ticket
router.post('/', protect, authorize('student'), raiseTicket);

// @desc    Get support tickets
router.get('/', protect, getTickets);

// @desc    Resolve a ticket
router.put('/:id/resolve', protect, authorize('admin'), resolveTicket);

module.exports = router;
