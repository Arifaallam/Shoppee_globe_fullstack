// SHOPPE GLOBE BACKEND SERVER
// This is the main server file that sets up the Express.js application
// and connects to MongoDB database

// Load environment variables from .env file
require('dotenv').config();

// Import required packages
const express = require('express');        // Web framework for Node.js
const mongoose = require('mongoose');      // MongoDB object modeling tool
const cors = require('cors');              // Cross-Origin Resource Sharing middleware
const morgan = require('morgan');          // HTTP request logger middleware

// Create Express application instance
const app = express();

// MIDDLEWARE SETUP
// Middleware functions are executed in order for every request

// Enable CORS (Cross-Origin Resource Sharing) - allows frontend to access API
app.use(cors());

// Parse incoming JSON requests - converts JSON body to req.body object
app.use(express.json());

// Log HTTP requests to console (useful for debugging)
app.use(morgan('dev'));

// Import authentication middleware for protecting routes
const auth = require('./middleware/auth');

// ROUTES SETUP
// Define API endpoints and their corresponding route handlers

// Health check endpoint - used to verify server is running
app.get('/', (req, res) => {
  res.json({ message: 'Shoppe Globe Backend API is running!' });
});

// API ROUTES
// Mount route modules at specific URL paths

// User management routes (register, login, profile)
app.use('/api/users', require('./routes/users'));

// Product management routes (CRUD operations for products)
app.use('/api/products', require('./routes/products'));

// Order management routes (create, view, update orders)
app.use('/api/orders', require('./routes/orders'));

// Authentication routes (test auth, get profile)
app.use('/api/auth', require('./routes/auth'));

// Cart routes with authentication middleware
// The auth middleware protects all cart routes - requires valid JWT token
app.use('/api/cart', require('./middleware/auth'), require('./routes/cart'));

// ERROR HANDLING MIDDLEWARE
// These middleware functions handle errors and catch-all scenarios

// 404 handler - catches all requests that don't match any defined routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler - catches all errors thrown in the application
app.use((err, req, res, next) => {
  console.error(err.stack);  // Log the error stack trace for debugging
  res.status(500).json({ message: 'Something went wrong!' });
});

// SERVER CONFIGURATION
// Set up server port and database connection

// Get port from environment variable or use default port 5000
const PORT = process.env.PORT || 5000;

// Get MongoDB connection string from environment variable or use default local database
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/shoppeglobe';

// DATABASE CONNECTION
// Connect to MongoDB database before starting the server

// Check if MongoDB URI is provided and valid
if (MONGO_URI && MONGO_URI.includes('mongodb')) {
  // Attempt to connect to MongoDB
  mongoose.connect(MONGO_URI)
    .then(() => {
      console.log('✅ Connected to MongoDB');
      startServer();  // Start server after successful database connection
    })
    .catch(err => {
      console.log('⚠️  MongoDB connection failed, starting server without database:', err.message);
      startServer();  // Start server even if database connection fails
    });
} else {
  console.log('⚠️  No MongoDB URI provided, starting server without database');
  startServer();  // Start server without database
}

// SERVER STARTUP FUNCTION
// This function starts the HTTP server and sets up error handling

function startServer() {
  // Start the HTTP server on the specified port
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });

  // SERVER ERROR HANDLING
  // Handle various server and process errors

  // Handle server-specific errors (like port already in use)
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Please try a different port.`);
    } else {
      console.error('❌ Server error:', error);
    }
  });

  // PROCESS TERMINATION HANDLING
  // Handle graceful shutdown when the process is terminated

  // Handle Ctrl+C (SIGINT signal)
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server gracefully...');
    server.close(() => {
      console.log('✅ Server closed');
      process.exit(0);  // Exit with success code
    });
  });

  // Handle termination signal (SIGTERM)
  process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down server gracefully...');
    server.close(() => {
      console.log('✅ Server closed');
      process.exit(0);  // Exit with success code
    });
  });

  // UNCAUGHT EXCEPTION HANDLING
  // Handle unexpected errors that weren't caught by try-catch blocks

  // Handle uncaught exceptions (synchronous errors)
  process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    server.close(() => {
      process.exit(1);  // Exit with error code
    });
  });

  // Handle unhandled promise rejections (asynchronous errors)
  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    server.close(() => {
      process.exit(1);  // Exit with error code
    });
  });
}
