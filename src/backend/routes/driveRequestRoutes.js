const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createDriveRequest,
  getMyRequests,
  getAllRequests,
  reviewRequest,
} = require('../controllers/driveRequestController');

const router = express.Router();

// Recruiter routes
router.post('/',     authMiddleware, roleMiddleware(['recruiter']), createDriveRequest);
router.get('/mine',  authMiddleware, roleMiddleware(['recruiter']), getMyRequests);

// Coordinator routes — named before parameterized
router.get('/all',           authMiddleware, roleMiddleware(['coordinator']), getAllRequests);
router.put('/:requestId',    authMiddleware, roleMiddleware(['coordinator']), reviewRequest);

module.exports = router;
