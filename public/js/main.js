// =============================================
// TerritoryRunner Main JavaScript
// =============================================

// State Variables
let isRunning = false;

// =============================================
// Auth State Management
// =============================================
function getAuthToken() {
  return localStorage.getItem('authToken');
}

function getUserData() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function isLoggedIn() {
  return !!getAuthToken();
}

function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  localStorage.removeItem('pendingVerificationEmail');
  updateAuthUI();
}

function updateAuthUI() {
  console.log('updateAuthUI called, isLoggedIn:', isLoggedIn());
  const authBtnsDesktop = document.getElementById('authBtnsDesktop');
  const userMenuDesktop = document.getElementById('userMenuDesktop');
  const authBtnsMobile = document.getElementById('authBtnsMobile');
  const userMenuMobile = document.getElementById('userMenuMobile');
  const userNameDesktop = document.getElementById('userNameDesktop');
  const userNameMobile = document.getElementById('userNameMobile');

  console.log('Elements found:', {
    authBtnsDesktop: !!authBtnsDesktop,
    userMenuDesktop: !!userMenuDesktop,
    authBtnsMobile: !!authBtnsMobile,
    userMenuMobile: !!userMenuMobile
  });

  if (isLoggedIn()) {
    const user = getUserData();
    const displayName = user ? user.name : 'User';
    console.log('Logged in as:', displayName);

    // Desktop
    if (authBtnsDesktop) {
      authBtnsDesktop.classList.add('hidden');
      console.log('authBtnsDesktop classes after add hidden:', authBtnsDesktop.className);
    }
    if (userMenuDesktop) {
      userMenuDesktop.classList.remove('hidden');
      console.log('userMenuDesktop classes after remove hidden:', userMenuDesktop.className);
    }
    if (userNameDesktop) userNameDesktop.textContent = `Hi, ${displayName}`;

    // Mobile
    if (authBtnsMobile) authBtnsMobile.classList.add('hidden');
    if (userMenuMobile) userMenuMobile.classList.remove('hidden');
    if (userNameMobile) userNameMobile.textContent = `Hi, ${displayName}`;
  } else {
    console.log('Not logged in');

    // Desktop
    if (authBtnsDesktop) {
      authBtnsDesktop.classList.remove('hidden');
      console.log('authBtnsDesktop classes after remove hidden:', authBtnsDesktop.className);
    }
    if (userMenuDesktop) {
      userMenuDesktop.classList.add('hidden');
      console.log('userMenuDesktop classes after add hidden:', userMenuDesktop.className);
    }

    // Mobile
    if (authBtnsMobile) authBtnsMobile.classList.remove('hidden');
    if (userMenuMobile) userMenuMobile.classList.add('hidden');
  }
}

// =============================================
// Running Toggle Functionality
// =============================================
function toggleRunning() {
  isRunning = !isRunning;
  const runBtn = document.getElementById('runBtn');
  const runBtnText = document.getElementById('runBtnText');
  const playIcon = document.getElementById('playIcon');
  const stopIcon = document.getElementById('stopIcon');

  if (isRunning) {
    runBtn.classList.remove('bg-white', 'text-emerald-600');
    runBtn.classList.add('bg-red-500', 'text-white');
    runBtnText.textContent = 'Stop Running';
    playIcon.classList.add('hidden');
    stopIcon.classList.remove('hidden');
  } else {
    runBtn.classList.add('bg-white', 'text-emerald-600');
    runBtn.classList.remove('bg-red-500', 'text-white');
    runBtnText.textContent = 'Start Running Now';
    playIcon.classList.remove('hidden');
    stopIcon.classList.add('hidden');
  }
}

// =============================================
// Mobile Menu Toggle
// =============================================
function toggleMobileMenu() {
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIcon = document.getElementById('menuIcon');
  const closeIcon = document.getElementById('closeIcon');

  mobileMenu.classList.toggle('hidden');
  menuIcon.classList.toggle('hidden');
  closeIcon.classList.toggle('hidden');
}

// =============================================
// Desktop Navigation Active Tab
// =============================================
function setActiveTab(button) {
  const nav = button.parentElement;
  const buttons = nav.querySelectorAll('button');

  buttons.forEach(btn => {
    btn.classList.remove('bg-emerald-500', 'text-white', 'shadow-md', 'btn-shadow');
    btn.classList.add('text-base-content/60', 'hover:bg-base-200', 'hover:text-base-content');
  });

  button.classList.add('bg-emerald-500', 'text-white', 'shadow-md', 'btn-shadow');
  button.classList.remove('text-base-content/60', 'hover:bg-base-200', 'hover:text-base-content');
}

// =============================================
// Mobile Navigation Active Tab
// =============================================
function setActiveTabMobile(button) {
  const nav = button.parentElement;
  const buttons = nav.querySelectorAll('button');

  buttons.forEach(btn => {
    btn.classList.remove('bg-emerald-500', 'text-white');
    btn.classList.add('text-base-content/60', 'hover:bg-base-200', 'hover:text-base-content');
  });

  button.classList.add('bg-emerald-500', 'text-white');
  button.classList.remove('text-base-content/60', 'hover:bg-base-200', 'hover:text-base-content');

  // Close mobile menu after selection
  toggleMobileMenu();
}

// =============================================
// Initialize on DOM Load
// =============================================
document.addEventListener('DOMContentLoaded', function () {
  // Check and update auth UI
  updateAuthUI();
});
