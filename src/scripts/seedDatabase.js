require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');
const Account = require('../models/Account');
const Destination = require('../models/Destination');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Role.deleteMany({}),
      Account.deleteMany({}),
      Destination.deleteMany({})
    ]);

    console.log('Cleared existing data');

    // Create roles
    const roles = await Role.create([
      {
        name: 'ADMIN',
        description: 'System Administrator with full access',
        permissions: ['admin:all'],
        level: 10
      },
      {
        name: 'MANAGER',
        description: 'Account Manager with limited administrative access',
        permissions: [
          'users:read', 'users:update',
          'accounts:read', 'accounts:update',
          'destinations:create', 'destinations:read', 'destinations:update', 'destinations:delete',
          'roles:read',
          'logs:read'
        ],
        level: 5
      },
      {
        name: 'USER',
        description: 'Regular user with basic access',
        permissions: [
          'users:read',
          'destinations:read',
          'accounts:read'
        ],
        level: 1
      }
    ]);

    console.log('Created roles');

    // Create accounts
    const accounts = await Account.create([
      {
        name: 'TechCorp Enterprise',
        accountType: 'ENTERPRISE',
        description: 'Large technology corporation',
        subscriptionPlan: 'ENTERPRISE'
      },
      {
        name: 'Local Business Inc',
        accountType: 'BUSINESS',
        description: 'Small local business',
        subscriptionPlan: 'BASIC'
      }
    ]);

    console.log('Created accounts');

    // Create users
    const adminRole = roles.find(r => r.name === 'ADMIN');
    const managerRole = roles.find(r => r.name === 'MANAGER');
    const userRole = roles.find(r => r.name === 'USER');

    const users = await User.create([
      {
        firstName: 'System',
        lastName: 'Administrator',
        email: 'admin@example.com',
        password: 'Admin123!@#',
        phone: '+1234567890',
        role: adminRole._id,
        account: accounts[0]._id,
        isActive: true
      },
      {
        firstName: 'John',
        lastName: 'Manager',
        email: 'manager@example.com',
        password: 'Manager123!@#',
        phone: '+1234567891',
        role: managerRole._id,
        account: accounts[0]._id,
        isActive: true
      },
      {
        firstName: 'Jane',
        lastName: 'User',
        email: 'user@example.com',
        password: 'User123!@#',
        phone: '+1234567892',
        role: userRole._id,
        account: accounts[0]._id,
        isActive: true
      }
    ]);

    console.log('Created users');

    // Create sample destinations
    const destinations = await Destination.create([
      {
        name: 'Grand Hotel Plaza',
        type: 'HOTEL',
        description: 'Luxury hotel in downtown area',
        location: {
          type: 'Point',
          coordinates: [-74.006, 40.7128] // New York City
        },
        address: {
          street: '123 Broadway',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        rating: 4.5,
        amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Parking'],
        pricing: {
          currency: 'USD',
          priceRange: '$$$',
          averageCost: 200
        },
        account: accounts[0]._id,
        createdBy: users[1]._id
      },
      {
        name: 'Statue of Liberty',
        type: 'ATTRACTION',
        description: 'Iconic landmark and symbol of freedom',
        location: {
          type: 'Point',
          coordinates: [-74.0445, 40.6892]
        },
        address: {
          street: 'Liberty Island',
          city: 'New York',
          state: 'NY',
          zipCode: '10004',
          country: 'USA'
        },
        rating: 5,
        amenities: ['Tour Guide', 'Gift Shop', 'Accessibility'],
        pricing: {
          currency: 'USD',
          priceRange: '$',
          averageCost: 25
        },
        account: accounts[0]._id,
        createdBy: users[1]._id
      },
      {
        name: 'Mario\'s Italian Restaurant',
        type: 'RESTAURANT',
        description: 'Authentic Italian cuisine',
        location: {
          type: 'Point',
          coordinates: [-74.0060, 40.7589]
        },
        address: {
          street: '456 Little Italy St',
          city: 'New York',
          state: 'NY',
          zipCode: '10013',
          country: 'USA'
        },
        rating: 4.2,
        amenities: ['Outdoor Seating', 'Wine Bar', 'Takeout'],
        pricing: {
          currency: 'USD',
          priceRange: '$$',
          averageCost: 45
        },
        account: accounts[0]._id,
        createdBy: users[1]._id
      }
    ]);

    console.log('Created destinations');

    console.log('\n=== SEED DATA SUMMARY ===');
    console.log(`Created ${roles.length} roles`);
    console.log(`Created ${accounts.length} accounts`);
    console.log(`Created ${users.length} users`);
    console.log(`Created ${destinations.length} destinations`);
    
    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('Admin: admin@example.com / Admin123!@#');
    console.log('Manager: manager@example.com / Manager123!@#');
    console.log('User: user@example.com / User123!@#');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

const runSeed = async () => {
  await connectDB();
  await seedData();
};

// Run seeding if this file is executed directly
if (require.main === module) {
  runSeed();
}

module.exports = { seedData, connectDB };