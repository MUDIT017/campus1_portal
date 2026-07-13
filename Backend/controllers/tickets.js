const Ticket = require('../models/Ticket');

// Raise a support ticket
exports.raiseTicket = async (req, res) => {
  const { subject, description, teacherId } = req.body;

  if (!subject || !description || !teacherId) {
    return res.status(400).json({ message: 'Subject, description, and selected teacher are required' });
  }

  try {
    // studentId may be a populated object or a bare ObjectId
    const studentId = req.user.studentId?._id || req.user.studentId;
    console.log('[RAISE TICKET] studentId stored:', studentId?.toString());
    console.log('[RAISE TICKET] teacherId stored:', teacherId?.toString());

    const ticket = await Ticket.create({
      student: studentId,
      teacher: teacherId,
      subject,
      description
    });

    res.status(201).json(ticket);
  } catch (error) {
    console.error('[RAISE TICKET] Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// Get support tickets
exports.getTickets = async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      console.log('[GET TICKETS] Teacher user._id:', req.user._id.toString());
      // Find all tickets assigned to this teacher
      const tickets = await Ticket.find({ teacher: req.user._id })
        .populate('student')
        .sort({ createdAt: -1 });
      console.log('[GET TICKETS] Teacher tickets found:', tickets.length);
      return res.json(tickets);
    } else {
      // For students - studentId may be an ObjectId or populated object
      const studentId = req.user.studentId?._id || req.user.studentId;
      console.log('[GET TICKETS] Student studentId:', studentId?.toString());
      const tickets = await Ticket.find({ student: studentId })
        .populate('teacher', 'name email')
        .sort({ createdAt: -1 });
      console.log('[GET TICKETS] Student tickets found:', tickets.length);
      return res.json(tickets);
    }
  } catch (error) {
    console.error('[GET TICKETS] Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// Resolve a ticket
exports.resolveTicket = async (req, res) => {
  const { resolution } = req.body;

  if (!resolution) {
    return res.status(400).json({ message: 'Resolution message is required' });
  }

  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    ticket.status = 'Resolved';
    ticket.resolution = resolution;
    ticket.resolvedBy = req.user._id;
    ticket.resolvedAt = new Date();

    const updatedTicket = await ticket.save();
    res.json(updatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
