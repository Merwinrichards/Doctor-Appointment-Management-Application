const express = require('express');
const {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getDashboardAnalytics
} = require('../controllers/userController');
const { authenticateToken, authorizeRole, checkUserStatus } = require('../middleware/auth');

const router = express.Router();

// All routes require admin authentication
router.use(authenticateToken);
router.use(checkUserStatus);
router.use(authorizeRole('admin'));

// Get all users
router.get('/', getAllUsers);

// Get user by ID
router.get('/:id', getUserById);

// Update user status
router.put('/:id/status', updateUserStatus);

// Delete user
router.delete('/:id', deleteUser);

// Get dashboard analytics
router.get('/analytics/dashboard', getDashboardAnalytics);

module.exports = router;

