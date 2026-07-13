const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');

// Generate JWT token
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'dev-secret-key';
  return jwt.sign({ id }, secret, { expiresIn: '30d' });
};

// @desc    Register a new admin/teacher user
// @route   POST /api/auth/register-admin
// @access  Private (Admins only)
exports.registerAdmin = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'admin'
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Error during admin registration:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register a new student user
// @route   POST /api/auth/register-student
// @access  Public
exports.registerStudent = async (req, res) => {
  const { name, rollNumber, course, branch, semester, email, phone, guardianPhone, dob, password } = req.body;

  try {
    const studentExists = await Student.findOne({ rollNumber });
    if (studentExists) {
      return res.status(400).json({ message: 'Student with this Roll Number already registered' });
    }

    const emailExists = await Student.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Student with this Email already registered' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'A user account with this email already registered' });
    }

    const student = await Student.create({
      name,
      rollNumber,
      course,
      branch,
      semester,
      email,
      phone,
      guardianPhone,
      dob
    });

    let user = await User.create({
      name,
      email,
      password,
      role: 'student',
      studentId: student._id
    });

    if (user) {
      user = await user.populate('studentId');
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid registration details' });
    }
  } catch (error) {
    console.error('Error during student registration:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).populate('studentId');
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('studentId');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all teachers/admins
// @route   GET /api/auth/teachers
// @access  Private
exports.getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'admin' }).select('name email');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
