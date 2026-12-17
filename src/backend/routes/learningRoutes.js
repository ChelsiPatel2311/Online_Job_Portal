const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { materialUpload } = require('../middleware/uploadMiddleware');
const {
  createLearningMaterial,
  getAllLearningMaterials,
  getLearningMaterialById,
  incrementViewCount,
  updateLearningMaterial,
  deleteLearningMaterial,
} = require('../controllers/learningController');

const router = express.Router();

// ── Public routes ──────────────────────────────────────────────────────────
router.get('/',              getAllLearningMaterials);
router.get('/:materialId',   getLearningMaterialById);
router.post('/:materialId/view', incrementViewCount);

// ── Admin-only routes ──────────────────────────────────────────────────────
// POST / PUT use materialUpload.single('pdf') for optional file upload
router.post('/',              authMiddleware, roleMiddleware(['admin']), materialUpload.single('pdf'), createLearningMaterial);
router.put('/:materialId',    authMiddleware, roleMiddleware(['admin']), materialUpload.single('pdf'), updateLearningMaterial);
// PATCH is for simple JSON-only updates (e.g. toggle isActive) — no multer needed
router.patch('/:materialId',  authMiddleware, roleMiddleware(['admin']), updateLearningMaterial);
router.delete('/:materialId', authMiddleware, roleMiddleware(['admin']), deleteLearningMaterial);

module.exports = router;
