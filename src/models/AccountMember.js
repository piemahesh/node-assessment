const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     AccountMember:
 *       type: object
 *       required:
 *         - user
 *         - account
 *         - role
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the membership
 *         user:
 *           type: string
 *           description: Reference to the user
 *         account:
 *           type: string
 *           description: Reference to the account
 *         role:
 *           type: string
 *           description: Role within the account
 *         permissions:
 *           type: array
 *           items:
 *             type: string
 *           description: Additional permissions for this membership
 *         isActive:
 *           type: boolean
 *           description: Membership active status
 *         joinedDate:
 *           type: string
 *           format: date-time
 *           description: When the user joined the account
 *         invitedBy:
 *           type: string
 *           description: User who invited this member
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const accountMemberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: [true, 'Account reference is required']
  },
  role: {
    type: String,
    required: [true, 'Role is required'],
    enum: {
      values: ['OWNER', 'ADMIN', 'MANAGER', 'MEMBER', 'VIEWER'],
      message: 'Role must be OWNER, ADMIN, MANAGER, MEMBER, or VIEWER'
    }
  },
  permissions: [{
    type: String,
    enum: [
      'users:create', 'users:read', 'users:update', 'users:delete',
      'accounts:read', 'accounts:update',
      'destinations:create', 'destinations:read', 'destinations:update', 'destinations:delete',
      'members:invite', 'members:remove', 'members:update'
    ]
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  invitedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  invitationToken: String,
  invitationExpires: Date,
  lastActivity: Date,
  accessLevel: {
    type: Number,
    default: 1,
    min: 1,
    max: 10
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes
accountMemberSchema.index({ user: 1, account: 1 }, { unique: true });
accountMemberSchema.index({ account: 1, role: 1 });
accountMemberSchema.index({ isActive: 1 });

// Virtual for role display name
accountMemberSchema.virtual('roleDisplayName').get(function() {
  const roleNames = {
    'OWNER': 'Account Owner',
    'ADMIN': 'Administrator',
    'MANAGER': 'Manager',
    'MEMBER': 'Member',
    'VIEWER': 'Viewer'
  };
  return roleNames[this.role] || this.role;
});

module.exports = mongoose.model('AccountMember', accountMemberSchema);