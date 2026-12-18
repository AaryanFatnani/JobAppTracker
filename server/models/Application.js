const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    company: String,
    role: String,
    status: {
      type: String,
      enum: ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'],
    },
    platform: String,
    appliedDate: Date,
    jobLink: String,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
