const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  saveAttendance,
  getAttendanceByDate,
  getStudentAttendance
} = require('../controllers/attendance');

// @desc    Save/Update attendance for multiple students
router.post('/', protect, authorize('admin'), saveAttendance);

// @desc    Get attendance for all students on a specific date
router.get('/date/:date', protect, authorize('admin'), getAttendanceByDate);

// @desc    Get attendance history and summary for a single student
router.get('/student/:studentId', protect, getStudentAttendance);

module.exports = router;
