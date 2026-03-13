// =============================================
// Authentication Middleware
// =============================================

import { verifyToken } from '../utils/jwt.js';
import User from '../models/User.js';

// =============================================
// Protect Routes - Verify JWT Token
// =============================================
export const protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please login.'
      });
    }

    // Verify token
    const result = verifyToken(token);
    if (!result.valid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token. Please login again.'
      });
    }

    // Get user from token
    const user = await User.findById(result.decoded.id).select('-password -otp -otpExpiry');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please login again.'
      });
    }

    // Check if user is verified
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Account not verified. Please verify your email.'
      });
    }

    // Attach user to request
    req.user = user;
    next();

  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error. Please try again.'
    });
  }
};

// =============================================
// Optional Auth - Attach user if token exists
// =============================================
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];

      const result = verifyToken(token);
      if (result.valid) {
        const user = await User.findById(result.decoded.id).select('-password -otp -otpExpiry');
        if (user && user.isVerified) {
          req.user = user;
        }
      }
    }

    next();
  } catch (error) {
    // Continue without user
    next();
  }
};

export default { protect, optionalAuth };
