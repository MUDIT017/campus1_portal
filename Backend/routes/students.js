const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent
} = require('../controllers/students');

// @desc    Create a student (also creates their associated login user account)
router.post('/', protect, authorize('admin'), createStudent);

// @desc    Get all students
router.get('/', protect, authorize('admin'), getStudents);

// @desc    Get student by ID
router.get('/:id', protect, getStudentById);

// @desc    Update student details
router.put('/:id', protect, authorize('admin'), updateStudent);

// @desc    Delete student profile and associated data
router.delete('/:id', protect, authorize('admin'), deleteStudent);

module.exports = router;
