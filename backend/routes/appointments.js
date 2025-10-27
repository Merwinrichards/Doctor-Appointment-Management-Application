const express = require('express');
const {
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointmentStatus,
  deleteAppointment,
  createAppointmentValidation
} = require('../controllers/appointmentController');
const { authenticateToken, authorizeRole, checkUserStatus } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(checkUserStatus);

// Create appointment (patients only)
router.post('/', authorizeRole('patient'), createAppointmentValidation, createAppointment);

// Get appointments (all roles)
router.get('/', getAppointments);

// Get single appointment
router.get('/:id', getAppointment);

// Update appointment status
router.put('/:id', updateAppointmentStatus);

// Delete appointment
router.delete('/:id', deleteAppointment);

module.exports = router;

