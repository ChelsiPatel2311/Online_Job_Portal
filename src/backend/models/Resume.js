const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userRole:   { type: String, enum: ['student', 'jobseeker'], required: true },
  title:      { type: String, required: true, default: 'My Resume' },
  templateId: { type: String, required: true, default: 'template1' },
  personalInfo: {
    fullName: String, email: String, phone: String, location: String,
    linkedIn: String, portfolio: String, github: String, summary: String,
  },
  education: [{ institution: String, degree: String, fieldOfStudy: String, startYear: String, endYear: String, grade: String, description: String }],
  experience: [{ company: String, jobTitle: String, location: String, startDate: String, endDate: String, isCurrent: { type: Boolean, default: false }, description: String }],
  skills: [{ name: String, level: { type: String, enum: ['Beginner','Intermediate','Advanced','Expert'], default: 'Intermediate' } }],
  projects: [{ title: String, description: String, techStack: String, liveUrl: String, repoUrl: String }],
  certifications: [{ name: String, issuer: String, issueDate: String, expiryDate: String, credentialUrl: String }],
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);