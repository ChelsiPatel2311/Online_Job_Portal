const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Absolute paths based on this file's location
const resumeDir   = path.join(__dirname, '../uploads/resumes');
const materialDir = path.join(__dirname, '../uploads/materials');

// Ensure directories exist
if (!fs.existsSync(resumeDir))   fs.mkdirSync(resumeDir,   { recursive: true });
if (!fs.existsSync(materialDir)) fs.mkdirSync(materialDir, { recursive: true });

// Resume storage
const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resumeDir),
  filename:    (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + unique + path.extname(file.originalname).toLowerCase());
  },
});

// Material storage
const materialStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, materialDir),
  filename:    (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + unique + path.extname(file.originalname).toLowerCase());
  },
});

// File filter — accept PDF, DOC, DOCX by extension only
// (mimetype can differ across browsers/OS so we don't check it)
const resumeFileFilter = (req, file, cb) => {
  const allowedExts = ['.pdf', '.doc', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOC/DOCX files are allowed'), false);
  }
};

// Material file filter — also allow images for future use
const materialFileFilter = (req, file, cb) => {
  const allowedExts = ['.pdf', '.doc', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOC/DOCX files are allowed'), false);
  }
};

const resumeUpload = multer({
  storage:    resumeStorage,
  fileFilter: resumeFileFilter,
  limits:     { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

const materialUpload = multer({
  storage:    materialStorage,
  fileFilter: materialFileFilter,
  limits:     { fileSize: 10 * 1024 * 1024 }, // 10 MB for learning materials
});

module.exports = { resumeUpload, materialUpload };
