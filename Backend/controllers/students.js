const Student = require('../models/Student');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Ticket = require('../models/Ticket');

// Create a student (also creates their associated login user account)
exports.createStudent = async (req, res) => {
  const { name, rollNumber, course, branch, semester, email, phone, guardianPhone, dob } = req.body;

  try {
    const studentExists = await Student.findOne({ rollNumber });
    if (studentExists) {
      return res.status(400).json({ message: 'Student with this Roll Number already exists' });
    }

    const emailExists = await Student.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Student with this Email already exists' });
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

    await User.create({
      name,
      email,
      password: rollNumber,
      role: 'student',
      studentId: student._id
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all students
exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find({}).sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get student by ID
exports.getStudentById = async (req, res) => {
  try {
    if (req.user.role === 'student' && req.user.studentId.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Not authorized to view other profiles' });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update student details
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (req.body.name || req.body.email) {
      await User.findOneAndUpdate(
        { studentId: student._id },
        { 
          $set: { 
            name: req.body.name || student.name,
            email: req.body.email || student.email
          } 
        }
      );
    }

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete student profile and associated data
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await Student.findByIdAndDelete(req.params.id);
    await User.findOneAndDelete({ studentId: req.params.id });
    await Attendance.deleteMany({ student: req.params.id });
    await Ticket.deleteMany({ student: req.params.id });

    res.json({ message: 'Student and related records deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
