const express = require('express');
const {
  getAllDoctors,
  searchDoctors,
  getDoctorById,
  getDoctorAppointments,
  getDoctorAvailability,
  getSpecializations
} = require('../controllers/doctorController');
const { authenticateToken, checkUserStatus } = require('../middleware/auth');

const router = express.Router();

// Public routes (no authentication required)
router.get('/', getAllDoctors);
router.get('/search', searchDoctors);
router.get('/specializations', getSpecializations);
router.get('/:id', getDoctorById);
router.get('/:id/appointments', getDoctorAppointments);
router.get('/:id/availability', getDoctorAvailability);

module.exports = router;

