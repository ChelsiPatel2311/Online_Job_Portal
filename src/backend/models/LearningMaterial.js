const mongoose = require('mongoose');

// A single named resource link (can be a video, article, PDF, or external site)
const resourceLinkSchema = new mongoose.Schema(
  {
    label:       { type: String, required: true },   // e.g. "YouTube Tutorial"
    url:         { type: String, required: true },
    type:        { type: String, enum: ['video', 'pdf', 'article', 'site', 'other'], default: 'other' },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const learningMaterialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    // Primary content type (used for UI icon / primary action button)
    contentType: {
      type: String,
      enum: ['pdf', 'video', 'article', 'link'],
      default: 'pdf',
    },
    // Legacy / primary resource URL (PDF, article, or primary link)
    pdfUrl: {
      type: String,
      default: '',
    },
    // Dedicated YouTube / video embed URL (paste full YouTube URL — extracted to embed on frontend)
    videoUrl: {
      type: String,
      default: '',
    },
    // Primary external site/reference URL (docs, blog, course page)
    siteUrl: {
      type: String,
      default: '',
    },
    // Additional named resource links (videos, PDFs, articles, sites)
    resourceLinks: {
      type: [resourceLinkSchema],
      default: [],
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    tags: {
      type: [String],
      default: [],
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploaded by user ID is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Text index for full-text search
learningMaterialSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('LearningMaterial', learningMaterialSchema);
