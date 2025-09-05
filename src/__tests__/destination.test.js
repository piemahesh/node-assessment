const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Role = require('../models/Role');
const Account = require('../models/Account');
const Destination = require('../models/Destination');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/test_assessment_db';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGODB_URI);
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Role.deleteMany({});
  await Account.deleteMany({});
  await Destination.deleteMany({});
});

describe('Destination Endpoints', () => {
  let testAccount;
  let testRole;
  let testUser;
  let authToken;

  beforeEach(async () => {
    // Create test data
    testAccount = await Account.create({
      name: 'Test Account',
      accountType: 'BUSINESS'
    });

    testRole = await Role.create({
      name: 'MANAGER',
      permissions: ['destinations:create', 'destinations:read', 'destinations:update', 'destinations:delete']
    });

    testUser = await User.create({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      password: 'TestPassword123!',
      role: testRole._id,
      account: testAccount._id
    });

    // Get auth token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'TestPassword123!'
      });

    authToken = loginResponse.body.data.token;
  });

  describe('POST /api/destinations', () => {
    test('Should create a new destination', async () => {
      const destinationData = {
        name: 'Test Hotel',
        type: 'HOTEL',
        description: 'A beautiful test hotel',
        location: {
          coordinates: [-74.006, 40.7128]
        },
        address: {
          street: '123 Test St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        rating: 4.5,
        amenities: ['WiFi', 'Pool'],
        pricing: {
          currency: 'USD',
          priceRange: '$$',
          averageCost: 150
        }
      };

      const response = await request(app)
        .post('/api/destinations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(destinationData)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data.name).toBe(destinationData.name);
      expect(response.body.data.type).toBe(destinationData.type);
      expect(response.body.data.account).toBeDefined();
      expect(response.body.data.createdBy).toBeDefined();
    });

    test('Should return validation error for invalid destination data', async () => {
      const invalidData = {
        name: 'Te', // Too short
        type: 'INVALID_TYPE',
        // Missing required fields
      };

      const response = await request(app)
        .post('/api/destinations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/destinations', () => {
    beforeEach(async () => {
      // Create test destinations
      await Destination.create([
        {
          name: 'Hotel One',
          type: 'HOTEL',
          location: { coordinates: [-74.006, 40.7128] },
          address: { city: 'New York', country: 'USA' },
          account: testAccount._id,
          createdBy: testUser._id
        },
        {
          name: 'Restaurant Two',
          type: 'RESTAURANT',
          location: { coordinates: [-74.007, 40.7130] },
          address: { city: 'New York', country: 'USA' },
          account: testAccount._id,
          createdBy: testUser._id
        }
      ]);
    });

    test('Should get all destinations for the account', async () => {
      const response = await request(app)
        .get('/api/destinations')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.destinations).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
    });

    test('Should filter destinations by type', async () => {
      const response = await request(app)
        .get('/api/destinations?type=HOTEL')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.destinations).toHaveLength(1);
      expect(response.body.data.destinations[0].type).toBe('HOTEL');
    });

    test('Should search destinations by name', async () => {
      const response = await request(app)
        .get('/api/destinations?search=Hotel')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.destinations).toHaveLength(1);
      expect(response.body.data.destinations[0].name).toContain('Hotel');
    });
  });

  describe('GET /api/destinations/nearby', () => {
    test('Should find nearby destinations', async () => {
      // Create a destination
      await Destination.create({
        name: 'Nearby Hotel',
        type: 'HOTEL',
        location: { coordinates: [-74.006, 40.7128] },
        address: { city: 'New York', country: 'USA' },
        account: testAccount._id,
        createdBy: testUser._id
      });

      const response = await request(app)
        .get('/api/destinations/nearby?longitude=-74.006&latitude=40.7128&radius=1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('Should return error without coordinates', async () => {
      const response = await request(app)
        .get('/api/destinations/nearby')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Longitude and latitude are required');
    });
  });
});