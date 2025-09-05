const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     AuditLog:
 *       type: object
 *       required:
 *         - action
 *         - entity
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the log entry
 *         action:
 *           type: string
 *           enum: [CREATE, UPDATE, DELETE, LOGIN, LOGOUT]
 *           description: Action performed
 *         entity:
 *           type: string
 *           description: Entity affected
 *         entityId:
 *           type: string
 *           description: ID of the affected entity
 *         userId:
 *           type: string
 *           description: ID of the user who performed the action
 *         ipAddress:
 *           type: string
 *           description: IP address of the request
 *         userAgent:
 *           type: string
 *           description: User agent string
 *         details:
 *           type: object
 *           description: Additional details about the action
 *         timestamp:
 *           type: string
 *           format: date-time
 *           description: When the action occurred
 */

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: [true, 'Action is required'],
    enum: {
      values: ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'VIEW', 'EXPORT'],
      message: 'Invalid action type'
    }
  },
  entity: {
    type: String,
    required: [true, 'Entity is required'],
    trim: true,
    uppercase: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: function() {
      return !['LOGIN', 'LOGOUT'].includes(this.action);
    }
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account'
  },
  ipAddress: {
    type: String,
    required: [true, 'IP address is required']
  },
  userAgent: {
    type: String,
    required: [true, 'User agent is required']
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  previousValues: {
    type: mongoose.Schema.Types.Mixed
  },
  newValues: {
    type: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE', 'ERROR'],
    default: 'SUCCESS'
  },
  errorMessage: String,
  sessionId: String
}, {
  timestamps: { createdAt: 'timestamp', updatedAt: false }
});

// Indexes for efficient querying
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ entity: 1 });
auditLogSchema.index({ userId: 1 });
auditLogSchema.index({ account: 1 });
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ ipAddress: 1 });
auditLogSchema.index({ status: 1 });

// TTL index to automatically delete logs after 1 year
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 31536000 });

// Static method to log actions
auditLogSchema.statics.logAction = async function(logData) {
  try {
    const log = new this(logData);
    await log.save();
    return log;
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
};

module.exports = mongoose.model('AuditLog', auditLogSchema);