const { body, query } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { handleValidationErrors, asyncHandler } = require('../middleware/validation');

// Get all users (admin only)
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, status, page = 1, limit = 10 } = req.query;

  let query = {};
  if (role) query.role = role;
  if (status) query.status = status;

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  res.json({
    users,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total
  });
});

// Get user by ID
const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id).select('-password');
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({ user });
});

// Update user status
const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const user = await User.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({
    message: 'User status updated successfully',
    user
  });
});

// Delete user
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if user has any appointments
  const appointments = await Appointment.find({
    $or: [{ patientId: id }, { doctorId: id }]
  });

  if (appointments.length > 0) {
    return res.status(400).json({
      message: 'Cannot delete user with existing appointments'
    });
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({ message: 'User deleted successfully' });
});

// Get dashboard analytics
const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalPatients = await User.countDocuments({ role: 'patient' });
  const totalDoctors = await User.countDocuments({ role: 'doctor' });
  const activeDoctors = await User.countDocuments({ role: 'doctor', status: 'active' });
  const totalAppointments = await Appointment.countDocuments();
  const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
  const completedAppointments = await Appointment.countDocuments({ status: 'completed' });

  // Recent appointments
  const recentAppointments = await Appointment.find()
    .populate([
      { path: 'patientId', select: 'name email' },
      { path: 'doctorId', select: 'name specialization' }
    ])
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    analytics: {
      totalUsers,
      totalPatients,
      totalDoctors,
      activeDoctors,
      totalAppointments,
      pendingAppointments,
      completedAppointments
    },
    recentAppointments
  });
});

module.exports = {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getDashboardAnalytics
};

