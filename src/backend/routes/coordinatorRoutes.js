const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createCoordinatorProfile,
  getCoordinatorProfile,
  createPlacementDrive,
  getAllPlacementDrives,
  getCoordinatorPlacementDrives,
  updatePlacementDrive,
  getStudentsForPlacementDrive,
  getAllStudents,
} = require('../controllers/coordinatorController');

const router = express.Router();

// ── Profile ───────────────────────────────────────────────────────────────────
router.post('/profile', authMiddleware, roleMiddleware(['coordinator']), createCoordinatorProfile);
router.get('/profile',  authMiddleware, roleMiddleware(['coordinator']), getCoordinatorProfile);

// ── Placement drives — named routes BEFORE parameterized ──────────────────────
router.get('/placement-drives/all', getAllPlacementDrives);
router.get('/placement-drives',     authMiddleware, roleMiddleware(['coordinator']), getCoordinatorPlacementDrives);
router.post('/placement-drive',     authMiddleware, roleMiddleware(['coordinator']), createPlacementDrive);
router.put('/placement-drive/:driveId', authMiddleware, roleMiddleware(['coordinator']), updatePlacementDrive);

// ── Students — named routes BEFORE parameterized ──────────────────────────────
router.get('/students/list',    authMiddleware, roleMiddleware(['coordinator']), getAllStudents);
router.get('/students/:driveId', authMiddleware, getStudentsForPlacementDrive);

module.exports = router;
