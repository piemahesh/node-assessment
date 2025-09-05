# Node.js Assessment API

A comprehensive Node.js API application built with Express.js and MongoDB, implementing best practices for enterprise-level applications.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **MongoDB Integration**: Mongoose ODM with proper schema validation and indexing
- **Data Validation**: Comprehensive input validation using Joi
- **Security**: Rate limiting, CORS, input sanitization, and security headers
- **Logging**: Structured logging with Winston and audit trails
- **Testing**: Unit and integration tests with Jest and Supertest
- **API Documentation**: Interactive Swagger/OpenAPI documentation
- **Error Handling**: Centralized error handling with proper status codes

## Project Structure

```
src/
├── __tests__/           # Test files
├── config/              # Configuration files
├── controllers/         # Request handlers
├── middleware/          # Custom middleware
├── models/              # MongoDB/Mongoose models
├── routes/              # API route definitions
├── scripts/             # Database seeding and utility scripts
├── utils/               # Utility functions and helpers
├── validation/          # Input validation schemas
└── server.js           # Application entry point
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5.0 or higher)
- npm or yarn

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env file with your configuration
```

3. Start MongoDB service on your system

4. Seed the database with initial data:

```bash
npm run seed
```

5. Start the development server:

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### API Documentation

Interactive API documentation is available at:
- Development: `http://localhost:3000/api-docs`

### Default Login Credentials

After seeding the database, you can use these credentials:

- **Admin**: admin@example.com / Admin123!@#
- **Manager**: manager@example.com / Manager123!@#
- **User**: user@example.com / User123!@#

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users` - Get all users (with filtering, pagination)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (soft delete)
- `GET /api/users/stats` - Get user statistics

### Accounts
- `POST /api/accounts` - Create new account
- `GET /api/accounts` - Get all accounts
- `GET /api/accounts/:id` - Get account by ID
- `PUT /api/accounts/:id` - Update account
- `DELETE /api/accounts/:id` - Delete account

### Destinations
- `POST /api/destinations` - Create new destination
- `GET /api/destinations` - Get destinations (with filtering, geospatial queries)
- `GET /api/destinations/nearby` - Get nearby destinations
- `GET /api/destinations/:id` - Get destination by ID
- `PUT /api/destinations/:id` - Update destination
- `DELETE /api/destinations/:id` - Delete destination

### Roles
- `GET /api/roles` - Get all roles
- `POST /api/roles` - Create new role
- `GET /api/roles/:id` - Get role by ID

### Audit Logs
- `GET /api/logs` - Get audit logs (with filtering)

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Database Models

### User
- Personal information (firstName, lastName, email)
- Authentication data (password hash)
- Contact information (phone, address)
- Account and role references
- Activity tracking (lastLogin, isActive)

### Role
- Role name and description
- Permissions array for granular access control
- Hierarchical level system

### Account
- Account information (name, type, description)
- Settings and preferences
- Billing information
- Subscription plan management

### Destination
- Location data with GeoJSON support
- Address information
- Ratings and amenities
- Pricing information
- Operating hours
- Account and creator references

### AuditLog
- Action tracking (CREATE, UPDATE, DELETE, etc.)
- Entity and user references
- IP address and user agent logging
- Previous and new values for changes
- TTL index for automatic cleanup

## Security Features

- **Password Hashing**: BCrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Configurable request rate limiting
- **Input Sanitization**: MongoDB injection protection
- **CORS Protection**: Configurable cross-origin requests
- **Security Headers**: Helmet.js for security headers
- **Audit Logging**: Comprehensive action tracking

## Performance Features

- **Database Indexing**: Optimized queries with proper indexes
- **Pagination**: Efficient data loading with pagination
- **Geospatial Queries**: MongoDB 2dsphere indexes for location-based queries
- **Aggregation Pipelines**: Efficient data aggregation for statistics
- **Connection Pooling**: Optimized MongoDB connection management

## Environment Variables

See `.env.example` for all available configuration options:

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRES_IN`: Token expiration time
- `RATE_LIMIT_WINDOW`: Rate limiting window in minutes
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window
- `LOG_LEVEL`: Logging level

## Development

- Code follows ESLint and Prettier standards
- Comprehensive error handling and logging
- Input validation on all endpoints
- Structured project organization
- Database migrations and seeding scripts