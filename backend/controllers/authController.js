const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const { handleValidationErrors, asyncHandler } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Register validation rules
const registerValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('contact').trim().isLength({ min: 10 }).withMessage('Valid contact number is required'),
  body('role').isIn(['patient', 'doctor', 'admin']).withMessage('Invalid role'),
  handleValidationErrors
];

// Login validation rules
const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

// Register new user
const register = asyncHandler(async (req, res) => {
  const { name, email, password, contact, role, specialization, consultationFee } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists with this email' });
  }

  // Create new user
  const user = new User({
    name,
    email,
    password,
    contact,
    role,
    specialization: role === 'doctor' ? specialization : undefined,
    consultationFee: role === 'doctor' ? consultationFee : undefined
  });

  await user.save();

  // Generate token
  const token = generateToken(user._id);

  res.status(201).json({
    message: 'User registered successfully',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      contact: user.contact,
      specialization: user.specialization,
      consultationFee: user.consultationFee
    }
  });
});

// Login user
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  // Check user status
  if (user.status !== 'active') {
    return res.status(403).json({ message: 'Account is inactive or suspended' });
  }

  // Generate token
  const token = generateToken(user._id);

  res.json({
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      contact: user.contact,
      specialization: user.specialization,
      consultationFee: user.consultationFee,
      status: user.status
    }
  });
});

// Get user profile
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json({ user });
});

// Update user profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, contact, specialization, consultationFee, availableSlots, bio, qualifications } = req.body;
  
  const updateData = { name, contact };
  
  if (req.user.role === 'doctor') {
    updateData.specialization = specialization;
    updateData.consultationFee = consultationFee;
    updateData.availableSlots = availableSlots;
    updateData.bio = bio;
    updateData.qualifications = qualifications;
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updateData,
    { new: true, runValidators: true }
  ).select('-password');

  res.json({
    message: 'Profile updated successfully',
    user
  });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  registerValidation,
  loginValidation
};

