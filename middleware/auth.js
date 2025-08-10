// AUTHENTICATION MIDDLEWARE
// This middleware validates JWT tokens and protects routes
// It extracts the user information from the token and adds it to the request

const jwt = require('jsonwebtoken');  // JSON Web Token library for token verification

// Authentication middleware function
// This function runs before protected routes to verify user authentication
const auth = (req, res, next) => {
  // Extract the JWT token from the Authorization header
  // Format: "Bearer <token>" - we remove "Bearer " to get just the token
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  // Check if token exists
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }
  
  try {
    // Verify the token using the JWT secret from environment variables
    // This decodes the token and checks if it's valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Add the decoded user information to the request object
    // This makes user data available in route handlers via req.user
    req.user = decoded;
    
    // Continue to the next middleware or route handler
    next();
  } catch (err) {
    // If token verification fails (invalid, expired, or malformed)
    res.status(400).json({ message: 'Invalid token.' });
  }
};

// Export the middleware function for use in other files
module.exports = auth;