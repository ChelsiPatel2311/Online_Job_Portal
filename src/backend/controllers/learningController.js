const LearningMaterial = require('../models/LearningMaterial');
const sendResponse = require('../utils/responseHandler');

// ─── Helper: parse resourceLinks from request body ───────────────────────────
const parseResourceLinks = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(r => r.url && r.label);
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(r => r.url && r.label) : [];
  } catch {
    return [];
  }
};

// ─── Create Learning Material ────────────────────────────────────────────────
const createLearningMaterial = async (req, res) => {
  try {
    const uploadedBy = req.user.userId;
    const { title, description, category, videoUrl, siteUrl,
            resourceLinks, contentType, difficulty, tags } = req.body;

    // If a PDF file was uploaded via multipart, use its server path.
    // Otherwise fall back to the pdfUrl text field sent in the body.
    let pdfUrl = req.body.pdfUrl || '';
    if (req.file) {
      pdfUrl = `/uploads/materials/${req.file.filename}`;
    }

    const material = new LearningMaterial({
      title,
      description,
      category,
      pdfUrl,
      videoUrl:      videoUrl  || '',
      siteUrl:       siteUrl   || '',
      resourceLinks: parseResourceLinks(resourceLinks),
      contentType:   contentType || 'pdf',
      difficulty:    difficulty  || 'beginner',
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : []),
      uploadedBy,
      isActive: true,
    });

    await material.save();
    sendResponse(res, 201, true, 'Learning material created successfully', material);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Get All Learning Materials ──────────────────────────────────────────────
// Supports: ?category=, ?difficulty=, ?search=, ?page=, ?limit=
const getAllLearningMaterials = async (req, res) => {
  try {
    const { category, difficulty, search, page = 1, limit = 50, all } = req.query;

    const skip = (page - 1) * limit;
    // If ?all=true is passed (admin use), return both active and inactive
    const query = all === 'true' ? {} : { isActive: true };

    if (category)   query.category   = category;
    if (difficulty) query.difficulty = difficulty;

    // Full-text search if provided; otherwise simple regex search
    if (search) {
      const rx = new RegExp(search, 'i');
      query.$or = [
        { title:       rx },
        { description: rx },
        { tags:        rx },
        { category:    rx },
      ];
    }

    const [materials, total] = await Promise.all([
      LearningMaterial.find(query)
        .populate('uploadedBy', 'fullName email')
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 }),
      LearningMaterial.countDocuments(query),
    ]);

    sendResponse(res, 200, true, 'Learning materials retrieved successfully', {
      materials,
      pagination: {
        page:  parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Get Single Learning Material ────────────────────────────────────────────
const getLearningMaterialById = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await LearningMaterial.findById(materialId)
      .populate('uploadedBy', 'fullName email');

    if (!material) {
      return sendResponse(res, 404, false, 'Learning material not found');
    }

    sendResponse(res, 200, true, 'Learning material retrieved successfully', material);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Increment View Count ─────────────────────────────────────────────────────
// POST /learning/:materialId/view  — public, no auth required
const incrementViewCount = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await LearningMaterial.findByIdAndUpdate(
      materialId,
      { $inc: { viewCount: 1 } },
      { new: true, select: 'viewCount' }
    );

    if (!material) {
      return sendResponse(res, 404, false, 'Learning material not found');
    }

    sendResponse(res, 200, true, 'View counted', { viewCount: material.viewCount });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Update Learning Material ─────────────────────────────────────────────────
const updateLearningMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;
    const { title, description, category, videoUrl, siteUrl,
            resourceLinks, isActive, contentType, difficulty, tags } = req.body;

    const material = await LearningMaterial.findById(materialId);
    if (!material) {
      return sendResponse(res, 404, false, 'Learning material not found');
    }

    // If a new PDF file was uploaded, use it. If pdfUrl text was sent, use that.
    // If neither, keep existing pdfUrl unchanged.
    if (req.file) {
      material.pdfUrl = `/uploads/materials/${req.file.filename}`;
    } else if (req.body.pdfUrl !== undefined) {
      material.pdfUrl = req.body.pdfUrl;
    }

    if (title       !== undefined) material.title       = title;
    if (description !== undefined) material.description = description;
    if (category    !== undefined) material.category    = category;
    if (videoUrl    !== undefined) material.videoUrl    = videoUrl;
    if (siteUrl     !== undefined) material.siteUrl     = siteUrl;
    if (resourceLinks !== undefined) material.resourceLinks = parseResourceLinks(resourceLinks);
    if (contentType !== undefined) material.contentType = contentType;
    if (difficulty  !== undefined) material.difficulty  = difficulty;
    if (isActive    !== undefined) material.isActive    = isActive;
    if (tags        !== undefined) {
      material.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    await material.save();
    sendResponse(res, 200, true, 'Learning material updated successfully', material);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Delete Learning Material ─────────────────────────────────────────────────
const deleteLearningMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await LearningMaterial.findById(materialId);
    if (!material) {
      return sendResponse(res, 404, false, 'Learning material not found');
    }

    await LearningMaterial.findByIdAndDelete(materialId);
    sendResponse(res, 200, true, 'Learning material deleted successfully');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createLearningMaterial,
  getAllLearningMaterials,
  getLearningMaterialById,
  incrementViewCount,
  updateLearningMaterial,
  deleteLearningMaterial,
};
