const { body, query } = require('express-validator');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { handleValidationErrors, asyncHandler } = require('../middleware/validation');

// Create appointment validation
const createAppointmentValidation = [
  body('doctorId').isMongoId().withMessage('Valid doctor ID is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('reason').trim().isLength({ min: 10 }).withMessage('Reason must be at least 10 characters'),
  handleValidationErrors
];

// Create appointment
const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, time, reason } = req.body;
  const patientId = req.user._id;

  // Check if doctor exists and is active
  const doctor = await User.findOne({ _id: doctorId, role: 'doctor', status: 'active' });
  if (!doctor) {
    return res.status(404).json({ message: 'Doctor not found or inactive' });
  }

  // Check if appointment time is in the future
  const appointmentDateTime = new Date(`${date}T${time}`);
  if (appointmentDateTime <= new Date()) {
    return res.status(400).json({ message: 'Appointment must be scheduled for future date and time' });
  }

  // Check for conflicting appointments
  const existingAppointment = await Appointment.findOne({
    doctorId,
    date: new Date(date),
    time,
    status: { $in: ['pending', 'approved'] }
  });

  if (existingAppointment) {
    return res.status(400).json({ message: 'Time slot is already booked' });
  }

  // Create appointment
  const appointment = new Appointment({
    patientId,
    doctorId,
    date: new Date(date),
    time,
    reason,
    consultationFee: doctor.consultationFee
  });

  await appointment.save();

  // Populate appointment with user details
  await appointment.populate([
    { path: 'patientId', select: 'name email contact' },
    { path: 'doctorId', select: 'name specialization consultationFee' }
  ]);

  res.status(201).json({
    message: 'Appointment created successfully',
    appointment
  });
});

// Get appointments (role-based)
const getAppointments = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const userId = req.user._id;
  const role = req.user.role;

  let query = {};
  let populateFields = [];

  if (role === 'patient') {
    query.patientId = userId;
    populateFields = [{ path: 'doctorId', select: 'name specialization consultationFee contact' }];
  } else if (role === 'doctor') {
    query.doctorId = userId;
    populateFields = [{ path: 'patientId', select: 'name email contact' }];
  } else if (role === 'admin') {
    populateFields = [
      { path: 'patientId', select: 'name email contact' },
      { path: 'doctorId', select: 'name specialization consultationFee contact' }
    ];
  }

  if (status) {
    query.status = status;
  }

  const appointments = await Appointment.find(query)
    .populate(populateFields)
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

// Get single appointment
const getAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const role = req.user.role;

  let query = { _id: id };

  // Patients can only see their own appointments
  // Doctors can only see appointments with them
  // Admins can see all appointments
  if (role === 'patient') {
    query.patientId = userId;
  } else if (role === 'doctor') {
    query.doctorId = userId;
  }

  const appointment = await Appointment.findOne(query).populate([
    { path: 'patientId', select: 'name email contact' },
    { path: 'doctorId', select: 'name specialization consultationFee contact' }
  ]);

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  res.json({ appointment });
});

// Update appointment status
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, notes, prescription, followUpDate } = req.body;
  const userId = req.user._id;
  const role = req.user.role;

  let query = { _id: id };

  // Only doctors can approve/reject appointments
  if (role === 'doctor') {
    query.doctorId = userId;
  } else if (role === 'patient') {
    query.patientId = userId;
    // Patients can only cancel appointments
    if (status !== 'cancelled') {
      return res.status(403).json({ message: 'Patients can only cancel appointments' });
    }
  }

  const updateData = { status };
  if (notes) updateData.notes = notes;
  if (prescription) updateData.prescription = prescription;
  if (followUpDate) updateData.followUpDate = followUpDate;

  const appointment = await Appointment.findOneAndUpdate(
    query,
    updateData,
    { new: true, runValidators: true }
  ).populate([
    { path: 'patientId', select: 'name email contact' },
    { path: 'doctorId', select: 'name specialization consultationFee contact' }
  ]);

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  res.json({
    message: 'Appointment updated successfully',
    appointment
  });
});

// Delete appointment (cancel)
const deleteAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const role = req.user.role;

  let query = { _id: id };

  if (role === 'patient') {
    query.patientId = userId;
  } else if (role === 'doctor') {
    query.doctorId = userId;
  }

  const appointment = await Appointment.findOneAndDelete(query);

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  res.json({ message: 'Appointment cancelled successfully' });
});

module.exports = {
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointmentStatus,
  deleteAppointment,
  createAppointmentValidation
};

