const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  registerAdmin,
  registerStudent,
  login,
  getMe,
  getTeachers
} = require('../controllers/auth');

// @desc    Register a new admin/teacher user
// @route   POST /api/auth/register-admin
// @access  Private (Admins only)
router.post('/register-admin', protect, authorize('admin'), registerAdmin);

// @desc    Register a new student user
// @route   POST /api/auth/register-student
// @access  Public
router.post('/register-student', registerStudent);

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', login);

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, getMe);

// @desc    Get all teachers/admins
// @route   GET /api/auth/teachers
// @access  Private
router.get('/teachers', protect, getTeachers);

module.exports = router;
