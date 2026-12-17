const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getUserComplaints,
} = require('../controllers/complaintController');

const router = express.Router();

// Protected routes
router.post('/', authMiddleware, createComplaint);
router.get('/', authMiddleware, roleMiddleware(['admin']), getAllComplaints);
router.get('/:complaintId', authMiddleware, getComplaintById);
router.put('/:complaintId', authMiddleware, roleMiddleware(['admin']), updateComplaintStatus);
router.get('/user/complaints', authMiddleware, getUserComplaints);

module.exports = router;
