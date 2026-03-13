// =============================================
// Authentication Controller
// =============================================

import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { sendOTPEmail, sendWelcomeEmail } from '../utils/email.js';
import { validateRegistration, validateLogin, isValidOTP, sanitizeInput } from '../utils/validation.js';

// =============================================
// Register User
// POST /api/auth/register
// =============================================
export const register = async (req, res) => {
  try {
    // Sanitize and extract input
    const name = sanitizeInput(req.body.name);
    const email = sanitizeInput(req.body.email);
    const password = req.body.password;

    // Validate input
    const validation = validateRegistration({ name, email, password });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      // If user exists but is not verified, allow re-registration
      if (!existingUser.isVerified) {
        // Generate new OTP
        const otp = existingUser.generateOTP();
        await existingUser.save();

        // Send OTP email
        await sendOTPEmail(email, otp, existingUser.name);

        return res.status(200).json({
          success: true,
          message: 'Account exists but not verified. A new OTP has been sent to your email.',
          data: {
            email: existingUser.email,
            requiresVerification: true
          }
        });
      }

      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password
    });

    // Generate OTP
    const otp = user.generateOTP();

    // Save user
    await user.save();

    // Send OTP email
    const emailResult = await sendOTPEmail(email, otp, name);

    if (!emailResult.success) {
      console.error('Failed to send OTP email:', emailResult.error);
    }

    // Response
    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email for the verification code.',
      data: {
        email: user.email,
        requiresVerification: true
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred during registration. Please try again.'
    });
  }
};

// =============================================
// Verify OTP
// POST /api/auth/verify-otp
// =============================================
export const verifyOTP = async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email);
    const otp = sanitizeInput(req.body.otp);

    // Validate OTP format
    if (!isValidOTP(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP format. Please enter a 6-digit code.'
      });
    }

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Account is already verified. Please login.'
      });
    }

    // Verify OTP
    const otpResult = user.verifyOTP(otp);
    await user.save();

    if (!otpResult.valid) {
      return res.status(400).json({
        success: false,
        message: otpResult.message
      });
    }

    // Send welcome email
    await sendWelcomeEmail(user.email, user.name);

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully. Welcome to TerritoryRunner!',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          isVerified: user.isVerified
        }
      }
    });

  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred during verification. Please try again.'
    });
  }
};

// =============================================
// Login User
// POST /api/auth/login
// =============================================
export const login = async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email);
    const password = req.body.password;

    // Validate input
    const validation = validateLogin({ email, password });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if verified
    // Temporarily disabled for testing
    // if (!user.isVerified) {
    //   // Generate new OTP and send
    //   const otp = user.generateOTP();
    //   await user.save();
    //   await sendOTPEmail(email, otp, user.name);

    //   return res.status(403).json({
    //     success: false,
    //     message: 'Account not verified. A new verification code has been sent to your email.',
    //     data: {
    //       email: user.email,
    //       requiresVerification: true
    //     }
    //   });
    // }

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          isVerified: user.isVerified
        }
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred during login. Please try again.'
    });
  }
};

// =============================================
// Resend OTP
// POST /api/auth/resend-otp
// =============================================
export const resendOTP = async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email);

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Account is already verified. Please login.'
      });
    }

    // Rate limiting - check last OTP request time (minimum 1 minute between requests)
    if (user.lastOtpRequest) {
      const timeSinceLastRequest = Date.now() - new Date(user.lastOtpRequest).getTime();
      const minTimeBetweenRequests = 60 * 1000; // 1 minute

      if (timeSinceLastRequest < minTimeBetweenRequests) {
        const remainingSeconds = Math.ceil((minTimeBetweenRequests - timeSinceLastRequest) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds} seconds before requesting a new code.`
        });
      }
    }

    // Generate new OTP
    const otp = user.generateOTP();
    await user.save();

    // Send OTP email
    const emailResult = await sendOTPEmail(email, otp, user.name);

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification code. Please try again.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'A new verification code has been sent to your email.'
    });

  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred. Please try again.'
    });
  }
};

export default { register, verifyOTP, login, resendOTP };
