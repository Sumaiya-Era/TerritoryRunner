// =============================================
// Authentication Routes
// =============================================

import express from 'express';
import { register, verifyOTP, login, resendOTP } from '../controllers/authController.js';

const router = express.Router();

// =============================================
// Routes
// =============================================

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * @body    { name: string, email: string, password: string }
 */
router.post('/register', register);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify user's email with OTP
 * @access  Public
 * @body    { email: string, otp: string }
 */
router.post('/verify-otp', verifyOTP);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 * @body    { email: string, password: string }
 */
router.post('/login', login);

/**
 * @route   POST /api/auth/resend-otp
 * @desc    Resend OTP to user's email
 * @access  Public
 * @body    { email: string }
 */
router.post('/resend-otp', resendOTP);

export default router;
