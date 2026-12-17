const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
    },
    website: String,
    address: String,
    city: String,
    state: String,
    country: String,
    contactNumber: String,
    industryType: String,
    companySizeRange: String,
    description: String,
    logo: String,
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);
