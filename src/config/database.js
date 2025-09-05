const mongoose = require('mongoose');
const logger = require('../utils/logger');
require("dotenv").config();

class DatabaseConnection {
  static async connectDB() {
    try {
      const mongoURI = process.env.MONGODB_URI;

      console.log(mongoURI,"❤️❤️❤️❤️❤️")
      
      if (!mongoURI) {
        throw new Error('MONGODB_URI environment variable is not defined');
      }

      const options = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      };

      await mongoose.connect(mongoURI, options);
      
      logger.info('MongoDB connected successfully');
      
      // Handle connection events
      mongoose.connection.on('error', (error) => {
        logger.error('MongoDB connection error:', error);
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
      });

    } catch (error) {
      logger.error('MongoDB connection failed:', error);
      throw error;
    }
  }

  static async disconnectDB() {
    try {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed');
    } catch (error) {
      logger.error('Error closing MongoDB connection:', error);
      throw error;
    }
  }
}

module.exports = DatabaseConnection;