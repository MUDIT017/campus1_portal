const Attendance = require('../models/Attendance');

// Save/Update attendance for multiple students
exports.saveAttendance = async (req, res) => {
  const { date, records } = req.body;

  if (!date || !records || !Array.isArray(records)) {
    return res.status(400).json({ message: 'Date and records array are required' });
  }

  try {
    const formattedDate = new Date(date);
    formattedDate.setUTCHours(0, 0, 0, 0);

    const savedRecords = [];

    for (const record of records) {
      const { studentId, status } = record;

      const attRecord = await Attendance.findOneAndUpdate(
        { student: studentId, date: formattedDate },
        { status },
        { upsert: true, new: true }
      );
      savedRecords.push(attRecord);
    }

    res.status(200).json({ message: 'Attendance processed successfully', count: savedRecords.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get attendance for all students on a specific date
exports.getAttendanceByDate = async (req, res) => {
  try {
    const targetDate = new Date(req.params.date);
    targetDate.setUTCHours(0, 0, 0, 0);

    const attendance = await Attendance.find({ date: targetDate }).populate('student');
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get attendance history and summary for a single student
exports.getStudentAttendance = async (req, res) => {
  try {
    if (req.user.role === 'student' && req.user.studentId.toString() !== req.params.studentId) {
      return res.status(403).json({ message: 'Not authorized to access these attendance files' });
    }

    const records = await Attendance.find({ student: req.params.studentId }).sort({ date: -1 });

    const total = records.length;
    const present = records.filter(r => r.status === 'Present').length;
    const absent = records.filter(r => r.status === 'Absent').length;
    const rate = total > 0 ? Math.round((present / total) * 105 / 1.05) : 100; // Keep same logic

    res.json({
      summary: {
        total,
        present,
        absent,
        attendanceRate: rate
      },
      records
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
