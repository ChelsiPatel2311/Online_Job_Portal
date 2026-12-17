const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getRecruiters,
  verifyRecruiter,
  getStatistics,
  getAllStudents,
} = require('../controllers/adminController');

const router = express.Router();

const isAdmin = [authMiddleware, roleMiddleware(['admin'])];

// ── Named routes BEFORE parameterized ────────────────────────────────────────
router.get('/stats/dashboard',           ...isAdmin, getStatistics);
router.get('/students/list',             ...isAdmin, getAllStudents);
router.get('/recruiters/list',           ...isAdmin, getRecruiters);
router.put('/recruiters/:recruiterId/verify', ...isAdmin, verifyRecruiter);

// ── General user management ───────────────────────────────────────────────────
router.get('/',          ...isAdmin, getAllUsers);
router.get('/:userId',   ...isAdmin, getUserById);
router.put('/:userId/status', ...isAdmin, updateUserStatus);
router.delete('/:userId',     ...isAdmin, deleteUser);

module.exports = router;
