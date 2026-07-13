const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollNumber: { type: String, required: true, unique: true },
  course: { type: String, required: true },
  branch: { type: String, required: true },
  semester: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  guardianPhone: { type: String, required: true },
  dob: { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
