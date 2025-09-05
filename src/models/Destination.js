const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Destination:
 *       type: object
 *       required:
 *         - name
 *         - type
 *         - location
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the destination
 *         name:
 *           type: string
 *           description: Destination name
 *         type:
 *           type: string
 *           enum: [HOTEL, RESTAURANT, ATTRACTION, TRANSPORT]
 *           description: Type of destination
 *         description:
 *           type: string
 *           description: Destination description
 *         location:
 *           type: object
 *           required:
 *             - coordinates
 *           properties:
 *             type:
 *               type: string
 *               enum: [Point]
 *               default: Point
 *             coordinates:
 *               type: array
 *               items:
 *                 type: number
 *               minItems: 2
 *               maxItems: 2
 *         address:
 *           type: object
 *           description: Destination address
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           description: Average rating
 *         amenities:
 *           type: array
 *           items:
 *             type: string
 *           description: Available amenities
 *         pricing:
 *           type: object
 *           description: Pricing information
 *         isActive:
 *           type: boolean
 *           description: Destination active status
 *         account:
 *           type: string
 *           description: Reference to the account
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const destinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Destination name is required'],
    trim: true,
    minlength: [3, 'Destination name must be at least 3 characters'],
    maxlength: [100, 'Destination name cannot exceed 100 characters']
  },
  type: {
    type: String,
    required: [true, 'Destination type is required'],
    enum: {
      values: ['HOTEL', 'RESTAURANT', 'ATTRACTION', 'TRANSPORT'],
      message: 'Destination type must be HOTEL, RESTAURANT, ATTRACTION, or TRANSPORT'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: [true, 'Coordinates are required'],
      validate: {
        validator: function(value) {
          return value.length === 2;
        },
        message: 'Coordinates must contain exactly 2 values [longitude, latitude]'
      }
    }
  },
  address: {
    street: { type: String, trim: true },
    city: { type: String, trim: true, required: [true, 'City is required'] },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, trim: true, required: [true, 'Country is required'] }
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
    default: 5
  },
  amenities: [{
    type: String,
    trim: true
  }],
  pricing: {
    currency: { type: String, default: 'USD' },
    priceRange: { type: String, enum: ['$', '$$', '$$$', '$$$$'] },
    averageCost: { type: Number, min: 0 }
  },
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: [true, 'Account reference is required']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator reference is required']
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
destinationSchema.index({ location: '2dsphere' });
destinationSchema.index({ name: 1 });
destinationSchema.index({ type: 1 });
destinationSchema.index({ account: 1 });
destinationSchema.index({ isActive: 1 });
destinationSchema.index({ 'address.city': 1 });
destinationSchema.index({ 'address.country': 1 });

module.exports = mongoose.model('Destination', destinationSchema);