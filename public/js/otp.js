// =============================================
// OTP Verification JavaScript
// =============================================

let timerInterval;
let timeRemaining = 300; // 5 minutes in seconds
let canResend = false;

// =============================================
// Initialize OTP Page
// =============================================
document.addEventListener('DOMContentLoaded', function () {
  // Get email from localStorage
  const email = localStorage.getItem('pendingVerificationEmail');

  if (!email) {
    // No email found, redirect to signup
    window.location.href = '/signup';
    return;
  }

  // Display email
  const userEmailSpan = document.getElementById('userEmail');
  if (userEmailSpan) {
    userEmailSpan.textContent = email;
  }

  // Initialize OTP inputs
  initOTPInputs();

  // Start timer
  startTimer();
});

// =============================================
// OTP Input Handling
// =============================================
function initOTPInputs() {
  const otpInputs = document.querySelectorAll('.otp-input');

  otpInputs.forEach((input, index) => {
    // Focus first input
    if (index === 0) {
      input.focus();
    }

    // Handle input
    input.addEventListener('input', (e) => {
      const value = e.target.value;

      // Only allow numbers
      if (!/^\d*$/.test(value)) {
        e.target.value = '';
        return;
      }

      // Move to next input
      if (value.length === 1 && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }

      // Auto-submit when all inputs are filled
      if (isOTPComplete()) {
        // Optional: auto-submit
        // document.getElementById('otpForm').dispatchEvent(new Event('submit'));
      }
    });

    // Handle backspace
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && index > 0) {
        otpInputs[index - 1].focus();
      }
    });

    // Handle paste
    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const pastedData = e.clipboardData.getData('text').trim();

      // Check if pasted data is 6 digits
      if (/^\d{6}$/.test(pastedData)) {
        pastedData.split('').forEach((digit, i) => {
          if (otpInputs[i]) {
            otpInputs[i].value = digit;
          }
        });
        otpInputs[5].focus();
      }
    });
  });
}

// Check if all OTP inputs are filled
function isOTPComplete() {
  const otpInputs = document.querySelectorAll('.otp-input');
  return Array.from(otpInputs).every(input => input.value.length === 1);
}

// Get OTP value
function getOTPValue() {
  const otpInputs = document.querySelectorAll('.otp-input');
  return Array.from(otpInputs).map(input => input.value).join('');
}

// Clear OTP inputs
function clearOTPInputs() {
  const otpInputs = document.querySelectorAll('.otp-input');
  otpInputs.forEach(input => {
    input.value = '';
  });
  otpInputs[0].focus();
}

// =============================================
// Timer Functions
// =============================================
function startTimer() {
  const timerSpan = document.getElementById('timer');
  const resendBtn = document.getElementById('resendBtn');

  // Reset timer
  timeRemaining = 300;
  canResend = false;
  resendBtn.disabled = true;

  // Clear any existing interval
  if (timerInterval) {
    clearInterval(timerInterval);
  }

  // Update timer display
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeRemaining--;
    updateTimerDisplay();

    if (timeRemaining <= 0) {
      clearInterval(timerInterval);
      canResend = true;
      resendBtn.disabled = false;
      timerSpan.textContent = 'Expired';
      timerSpan.classList.remove('text-emerald-600');
      timerSpan.classList.add('text-red-500');
    }
  }, 1000);
}

function updateTimerDisplay() {
  const timerSpan = document.getElementById('timer');
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  timerSpan.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// =============================================
// OTP Form Handler
// =============================================
const otpForm = document.getElementById('otpForm');
if (otpForm) {
  otpForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!isOTPComplete()) {
      showAlert('Please enter the complete 6-digit code.');
      return;
    }

    hideAlert();
    setLoading(true);

    const email = localStorage.getItem('pendingVerificationEmail');
    const otp = getOTPValue();

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, otp })
      });

      const data = await response.json();

      if (data.success) {
        // Clear pending email
        localStorage.removeItem('pendingVerificationEmail');

        // Save auth data
        saveAuthData(data.data.token, data.data.user);

        // Show success message
        showAlert(data.message, 'success');

        // Stop timer
        clearInterval(timerInterval);

        // Redirect to home
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      } else {
        showAlert(data.message || 'Verification failed. Please try again.');
        clearOTPInputs();
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      showAlert('An error occurred. Please try again.');
      clearOTPInputs();
    } finally {
      setLoading(false);
    }
  });
}

// =============================================
// Resend OTP
// =============================================
async function resendOTP() {
  if (!canResend) return;

  const email = localStorage.getItem('pendingVerificationEmail');
  if (!email) {
    window.location.href = '/signup';
    return;
  }

  const resendBtn = document.getElementById('resendBtn');
  resendBtn.disabled = true;
  resendBtn.textContent = 'Sending...';

  try {
    const response = await fetch('/api/auth/resend-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (data.success) {
      showAlert(data.message, 'success');
      startTimer();
      clearOTPInputs();
    } else {
      showAlert(data.message || 'Failed to resend code. Please try again.');
      canResend = true;
      resendBtn.disabled = false;
    }
  } catch (error) {
    console.error('Resend OTP error:', error);
    showAlert('An error occurred. Please try again.');
    canResend = true;
    resendBtn.disabled = false;
  }

  resendBtn.textContent = 'Resend Code';
}
