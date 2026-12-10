const mongoose = require('mongoose');

const credentialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['registration', 'empanelment', 'partnership', 'certification'],
      required: true,
    },
    issuer: {
      type: String,
      required: true,
      trim: true,
    },
    referenceNumber: {
      type: String,
      trim: true,
      default: '',
    },
    validUntil: {
      type: String,
      trim: true,
      default: '',
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    documentUrl: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

credentialSchema.index({ isVerified: 1, createdAt: -1 });

const Credential = mongoose.model('Credential', credentialSchema);

module.exports = Credential;

