const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Account:
 *       type: object
 *       required:
 *         - name
 *         - accountType
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the account
 *         name:
 *           type: string
 *           description: Account name
 *         accountType:
 *           type: string
 *           enum: [ENTERPRISE, BUSINESS, INDIVIDUAL]
 *           description: Type of account
 *         description:
 *           type: string
 *           description: Account description
 *         settings:
 *           type: object
 *           description: Account-specific settings
 *         isActive:
 *           type: boolean
 *           description: Account active status
 *         subscriptionPlan:
 *           type: string
 *           description: Current subscription plan
 *         billingInfo:
 *           type: object
 *           description: Billing information
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const accountSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Account name is required'],
    trim: true,
    minlength: [3, 'Account name must be at least 3 characters'],
    maxlength: [100, 'Account name cannot exceed 100 characters']
  },
  accountType: {
    type: String,
    required: [true, 'Account type is required'],
    enum: {
      values: ['ENTERPRISE', 'BUSINESS', 'INDIVIDUAL'],
      message: 'Account type must be ENTERPRISE, BUSINESS, or INDIVIDUAL'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  settings: {
    timezone: {
      type: String,
      default: 'UTC'
    },
    currency: {
      type: String,
      default: 'USD'
    },
    language: {
      type: String,
      default: 'en'
    },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true }
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  subscriptionPlan: {
    type: String,
    enum: ['FREE', 'BASIC', 'PREMIUM', 'ENTERPRISE'],
    default: 'FREE'
  },
  billingInfo: {
    companyName: String,
    taxId: String,
    billingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    }
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
accountSchema.index({ name: 1 });
accountSchema.index({ accountType: 1 });
accountSchema.index({ isActive: 1 });
accountSchema.index({ subscriptionPlan: 1 });

// Virtual for member count
accountSchema.virtual('memberCount', {
  ref: 'User',
  localField: '_id',
  foreignField: 'account',
  count: true
});

module.exports = mongoose.model('Account', accountSchema);