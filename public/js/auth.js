// =============================================
// Authentication JavaScript
// =============================================

const API_BASE_URL = '/api/auth';

// =============================================
// Utility Functions
// =============================================

// Show alert
function showAlert(message, type = 'error') {
  const alertContainer = document.getElementById('alertContainer');
  const alertBox = document.getElementById('alertBox');
  const alertMessage = document.getElementById('alertMessage');

  alertContainer.classList.remove('hidden');
  alertBox.className = `alert ${type === 'error' ? 'alert-error' : 'alert-success'}`;
  alertMessage.textContent = message;

  // Auto hide after 5 seconds
  setTimeout(() => {
    alertContainer.classList.add('hidden');
  }, 5000);
}

// Hide alert
function hideAlert() {
  const alertContainer = document.getElementById('alertContainer');
  if (alertContainer) {
    alertContainer.classList.add('hidden');
  }
}

// Toggle password visibility
function togglePasswordVisibility() {
  const passwordInput = document.getElementById('password');
  const eyeIcon = document.getElementById('eyeIcon');
  const eyeOffIcon = document.getElementById('eyeOffIcon');

  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    eyeIcon.classList.add('hidden');
    eyeOffIcon.classList.remove('hidden');
  } else {
    passwordInput.type = 'password';
    eyeIcon.classList.remove('hidden');
    eyeOffIcon.classList.add('hidden');
  }
}

// Set loading state
function setLoading(isLoading) {
  const submitBtn = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitText');
  const loadingSpinner = document.getElementById('loadingSpinner');

  if (isLoading) {
    submitBtn.disabled = true;
    submitText.classList.add('hidden');
    loadingSpinner.classList.remove('hidden');
  } else {
    submitBtn.disabled = false;
    submitText.classList.remove('hidden');
    loadingSpinner.classList.add('hidden');
  }
}

// Save auth data
function saveAuthData(token, user) {
  localStorage.setItem('authToken', token);
  localStorage.setItem('user', JSON.stringify(user));
}

// Get auth token
function getAuthToken() {
  return localStorage.getItem('authToken');
}

// Get user data
function getUserData() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

// Clear auth data
function clearAuthData() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  localStorage.removeItem('pendingVerificationEmail');
}

// Check if user is logged in
function isLoggedIn() {
  return !!getAuthToken();
}

// Redirect if logged in
function redirectIfLoggedIn() {
  if (isLoggedIn()) {
    window.location.href = '/';
  }
}

// =============================================
// Signup Form Handler
// =============================================
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  // Redirect if already logged in
  redirectIfLoggedIn();

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert();
    setLoading(true);

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (data.success) {
        // Store email for OTP verification
        localStorage.setItem('pendingVerificationEmail', email);

        // Show success message
        showAlert(data.message, 'success');

        // Redirect to OTP verification
        setTimeout(() => {
          window.location.href = '/verify-otp';
        }, 1500);
      } else {
        showAlert(data.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Signup error:', error);
      showAlert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  });
}

// =============================================
// Login Form Handler
// =============================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  // Redirect if already logged in
  redirectIfLoggedIn();

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert();
    setLoading(true);

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        // Save auth data
        saveAuthData(data.data.token, data.data.user);

        // Show success message
        showAlert('Login successful! Redirecting...', 'success');

        // Redirect to home
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      } else {
        // Check if needs verification
        if (data.data && data.data.requiresVerification) {
          localStorage.setItem('pendingVerificationEmail', email);
          showAlert(data.message);
          setTimeout(() => {
            window.location.href = '/verify-otp';
          }, 2000);
        } else {
          showAlert(data.message || 'Login failed. Please try again.');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      showAlert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  });
}

// =============================================
// Logout Function
// =============================================
function logout() {
  clearAuthData();
  window.location.href = '/login';
}

// =============================================
// Initialize on Load
// =============================================
document.addEventListener('DOMContentLoaded', function () {

});
