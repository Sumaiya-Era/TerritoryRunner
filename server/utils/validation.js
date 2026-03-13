// =============================================
// Validation Utility
// =============================================

// =============================================
// Validate Email
// =============================================
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// =============================================
// Validate Password
// =============================================
export const isValidPassword = (password) => {
  // Minimum 6 characters
  if (password.length < 6) {
    return {
      valid: false,
      message: 'Password must be at least 6 characters long'
    };
  }
  return { valid: true };
};

// =============================================
// Validate Name
// =============================================
export const isValidName = (name) => {
  if (!name || name.trim().length < 2) {
    return {
      valid: false,
      message: 'Name must be at least 2 characters long'
    };
  }
  if (name.length > 50) {
    return {
      valid: false,
      message: 'Name cannot exceed 50 characters'
    };
  }
  return { valid: true };
};

// =============================================
// Validate OTP
// =============================================
export const isValidOTP = (otp) => {
  // Must be exactly 6 digits
  const otpRegex = /^\d{6}$/;
  return otpRegex.test(otp);
};

// =============================================
// Sanitize Input
// =============================================
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim();
};

// =============================================
// Validate Registration Input
// =============================================
export const validateRegistration = (data) => {
  const errors = [];

  // Validate name
  const nameValidation = isValidName(data.name);
  if (!nameValidation.valid) {
    errors.push(nameValidation.message);
  }

  // Validate email
  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Please enter a valid email address');
  }

  // Validate password
  const passwordValidation = isValidPassword(data.password);
  if (!passwordValidation.valid) {
    errors.push(passwordValidation.message);
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

// =============================================
// Validate Login Input
// =============================================
export const validateLogin = (data) => {
  const errors = [];

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Please enter a valid email address');
  }

  if (!data.password || data.password.length < 1) {
    errors.push('Password is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

export default {
  isValidEmail,
  isValidPassword,
  isValidName,
  isValidOTP,
  sanitizeInput,
  validateRegistration,
  validateLogin
};
