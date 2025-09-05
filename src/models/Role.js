const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Role:
 *       type: object
 *       required:
 *         - name
 *         - permissions
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the role
 *         name:
 *           type: string
 *           description: Role name
 *         description:
 *           type: string
 *           description: Role description
 *         permissions:
 *           type: array
 *           items:
 *             type: string
 *           description: Array of permissions
 *         isActive:
 *           type: boolean
 *           description: Role active status
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Role name is required'],
    unique: true,
    trim: true,
    uppercase: true,
    minlength: [3, 'Role name must be at least 3 characters'],
    maxlength: [30, 'Role name cannot exceed 30 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  permissions: [{
    type: String,
    enum: [
      'users:create', 'users:read', 'users:update', 'users:delete',
      'accounts:create', 'accounts:read', 'accounts:update', 'accounts:delete',
      'destinations:create', 'destinations:read', 'destinations:update', 'destinations:delete',
      'roles:create', 'roles:read', 'roles:update', 'roles:delete',
      'logs:read', 'logs:delete',
      'admin:all'
    ]
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  level: {
    type: Number,
    default: 1,
    min: [1, 'Role level must be at least 1'],
    max: [10, 'Role level cannot exceed 10']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
roleSchema.index({ name: 1 });
roleSchema.index({ isActive: 1 });

// Virtual for user count
roleSchema.virtual('userCount', {
  ref: 'User',
  localField: '_id',
  foreignField: 'role',
  count: true
});

module.exports = mongoose.model('Role', roleSchema);