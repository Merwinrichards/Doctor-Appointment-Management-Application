const express = require('express');
const { register, login, getProfile, updateProfile, registerValidation, loginValidation } = require('../controllers/authController');
const { authenticateToken, checkUserStatus } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);

// Protected routes
router.get('/profile', authenticateToken, checkUserStatus, getProfile);
router.put('/profile', authenticateToken, checkUserStatus, updateProfile);

module.exports = router;

