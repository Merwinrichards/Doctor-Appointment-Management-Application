const { query } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { handleValidationErrors, asyncHandler } = require('../middleware/validation');

// Get all doctors
const getAllDoctors = asyncHandler(async (req, res) => {
  const { specialization, city, page = 1, limit = 10 } = req.query;

  let query = { role: 'doctor', status: 'active' };
  
  if (specialization) {
    query.specialization = new RegExp(specialization, 'i');
  }
  
  if (city) {
    query['address.city'] = new RegExp(city, 'i');
  }

  const doctors = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  res.json({
    doctors,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total
  });
});

// Search doctors
const searchDoctors = asyncHandler(async (req, res) => {
  const { q, specialization, city } = req.query;

  let query = { role: 'doctor', status: 'active' };

  if (q) {
    query.$or = [
      { name: new RegExp(q, 'i') },
      { specialization: new RegExp(q, 'i') },
      { 'address.city': new RegExp(q, 'i') }
    ];
  }

  if (specialization) {
    query.specialization = new RegExp(specialization, 'i');
  }

  if (city) {
    query['address.city'] = new RegExp(city, 'i');
  }

  const doctors = await User.find(query)
    .select('-password')
    .sort({ name: 1 });

  res.json({ doctors });
});

// Get doctor by ID
const getDoctorById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const doctor = await User.findOne({ _id: id, role: 'doctor' }).select('-password');
  if (!doctor) {
    return res.status(404).json({ message: 'Doctor not found' });
  }

  res.json({ doctor });
});

// Get doctor's appointments
const getDoctorAppointments = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, page = 1, limit = 10 } = req.query;

  // Verify doctor exists
  const doctor = await User.findOne({ _id: id, role: 'doctor' });
  if (!doctor) {
    return res.status(404).json({ message: 'Doctor not found' });
  }

  let query = { doctorId: id };
  if (status) query.status = status;

  const appointments = await Appointment.find(query)
    .populate({ path: 'patientId', select: 'name email contact' })
    .sort({ date: -1, time: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Appointment.countDocuments(query);

  res.json({
    appointments,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total
  });
});

// Get doctor's availability
const getDoctorAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  const doctor = await User.findOne({ _id: id, role: 'doctor' }).select('availableSlots');
  if (!doctor) {
    return res.status(404).json({ message: 'Doctor not found' });
  }

  // Get booked appointments for the date
  const bookedAppointments = await Appointment.find({
    doctorId: id,
    date: new Date(date),
    status: { $in: ['pending', 'approved'] }
  }).select('time');

  const bookedTimes = bookedAppointments.map(apt => apt.time);

  res.json({
    availableSlots: doctor.availableSlots,
    bookedTimes,
    date
  });
});

// Get specializations
const getSpecializations = asyncHandler(async (req, res) => {
  const specializations = await User.distinct('specialization', { 
    role: 'doctor', 
    status: 'active',
    specialization: { $exists: true, $ne: null }
  });

  res.json({ specializations });
});

module.exports = {
  getAllDoctors,
  searchDoctors,
  getDoctorById,
  getDoctorAppointments,
  getDoctorAvailability,
  getSpecializations
};

