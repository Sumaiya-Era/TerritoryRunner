// =============================================
// User Model - MongoDB Schema
// =============================================

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    type: String,
    default: null
  },
  otpExpiry: {
    type: Date,
    default: null
  },
  otpAttempts: {
    type: Number,
    default: 0
  },
  lastOtpRequest: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// =============================================
// Pre-save Hook - Hash Password
// =============================================
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// =============================================
// Instance Methods
// =============================================

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate OTP
userSchema.methods.generateOTP = function () {
  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Set OTP and expiry (5 minutes)
  this.otp = otp;
  this.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
  this.otpAttempts = 0;
  this.lastOtpRequest = new Date();

  return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = function (inputOtp) {
  // Check if OTP exists
  if (!this.otp || !this.otpExpiry) {
    return { valid: false, message: 'No OTP found. Please request a new one.' };
  }

  // Check if OTP is expired
  if (new Date() > this.otpExpiry) {
    return { valid: false, message: 'OTP has expired. Please request a new one.' };
  }

  // Check max attempts (5 attempts)
  if (this.otpAttempts >= 5) {
    return { valid: false, message: 'Maximum OTP attempts exceeded. Please request a new one.' };
  }

  // Increment attempts
  this.otpAttempts += 1;

  // Check if OTP matches
  if (this.otp !== inputOtp) {
    return { valid: false, message: 'Invalid OTP. Please try again.' };
  }

  // OTP is valid - clear it
  this.otp = null;
  this.otpExpiry = null;
  this.otpAttempts = 0;
  this.isVerified = true;

  return { valid: true, message: 'OTP verified successfully.' };
};

// Clear OTP
userSchema.methods.clearOTP = function () {
  this.otp = null;
  this.otpExpiry = null;
  this.otpAttempts = 0;
};

// =============================================
// Static Methods
// =============================================

// Find user by email
userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase() });
};

const User = mongoose.model('User', userSchema);

export default User;
