/**
 * PLUS AI - COMPLETE MAIN JAVASCRIPT
 * Email OTP Login
 * User Profile
 * Registration Modal
 * Razorpay Payment Integration
 * Payment Verification
 * Google Sheets Contact Form
 * Mobile Navigation
 * Sample Videos
 * Task Filtering
 * FAQ Accordion
 */

document.addEventListener('DOMContentLoaded', () => {
  const fontLink = document.getElementById('paWebFonts');
  if (fontLink) fontLink.media = 'all';

  // =====================================================
  // CONFIGURATION
  // =====================================================

  const GOOGLE_SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycbxGDXNSawwJfbunXoW5WoB4RRa3ObR8k9bweumhjzPe9U5C8X4GfPr-nA8RX8hA80F8/exec';

  const SESSION_KEY = 'plus_ai_session';
  const PROFILE_KEY = 'plus_ai_profile_v1';
  let restoreRetry = null;

  const PAYMENT_STORAGE_KEY =
    'plus_ai_pending_registration';

  const pendingPaymentKey = () => PAYMENT_STORAGE_KEY + ':' + String(loggedInUser?.id || '');

  const $ = id => document.getElementById(id);

  const $$ = selector =>
    Array.from(document.querySelectorAll(selector));

  // =====================================================
  // DOM ELEMENTS
  // =====================================================

  const navbar = document.querySelector('.navbar');

  const btnHamburger = $('btnHamburger');
  const mobileDrawer = $('mobileDrawer');
  const drawerOverlay = $('drawerOverlay');
  const btnCloseDrawer = $('btnCloseDrawer');

  const loginModal = $('loginModal');
  const uploadModal = $('uploadModal');

  const modalOverlays = $$('.modal-overlay');

  const openLoginButtons = $$('.btn-open-login');

  const taskFilterBtns = $$('.task-filter-btn');
  const taskCards = $$('.task-card');

  const faqQuestions = $$('.faq-question');

  const mobileStickyBar = $('mobileStickyBar');
  const heroSection = $('home');

  const loginForm = $('loginForm');
  const loginEmail = $('loginEmail');
  const loginName = $('loginName');
  const loginOtp = $('loginOtp');

  const loginNameGroup = $('loginNameGroup');
  const loginOtpSection = $('loginOtpSection');

  const sendOtpBtn = $('sendOtpBtn');
  const resendOtpBtn = $('resendOtpBtn');
  const verifyOtpBtn = $('verifyOtpBtn');
  const loginStatus = $('loginStatus');

  const userProfileBtn = $('userProfileBtn');
  const userDropdown = $('userDropdown');
  const navUserProfile = $('navUserProfile');

  const logoutBtn = $('logoutBtn');
  const mobileLogoutBtn = $('mobileLogoutBtn');

  const uploadForm = $('uploadForm');

  const registrationPayBtn =
    $('registrationPayBtn') ||
    uploadForm?.querySelector('button[type="submit"]');

  const registrationStatus = $('registrationStatus');
  const registrationAmount = $('registrationAmount');

  const paymentSuccessPopup = $('paymentSuccessPopup');

  // =====================================================
  // GLOBAL STATE
  // =====================================================

  let loggedInUser = null;
  const profileNameMedia = window.matchMedia('(max-width: 991px)');
  profileNameMedia.addEventListener('change', () => {
    if (!loggedInUser) return;
    const name = String(loggedInUser.name || 'User');
    setText('navUserName', profileNameMedia.matches ? Array.from(name.split(/\s+/)[0]).slice(0,6).join('') : name);
  });
  let sessionToken = '';

  let loginPopupTimer = null;
  let loginPopupShown = false;

  let pendingUpload = false;

  let otpCountdown = null;
  let requestedEmail = '';
  let loginBusy = false;
  let resendDeadline = 0;

  let logoutBusy = false;

  let paymentBusy = false;
  let checkingPayment = false;
  let paymentAmountReady = false;

  let paymentRetryTimer = null;

  let sessionRestorePromise = null;
  let restoringSession = false;

  let paymentAmountRequest = 0;

  // =====================================================
  // HELPER FUNCTIONS
  // =====================================================

  function setText(id, value) {

    const element = $(id);

    if (element) {

      element.textContent = String(value ?? '');

    }

  }

  function setHidden(id, hidden) {

    const element = $(id);

    if (element) {

      element.hidden = hidden;

    }

  }

  function storageGet(key) {

    try {

      return localStorage.getItem(key) || '';

    } catch (error) {

      return '';

    }

  }

  function storageSet(key, value) {

    try {

      localStorage.setItem(key, value);

      return true;

    } catch (error) {

      return false;

    }

  }

  function storageRemove(key) {

    try {

      localStorage.removeItem(key);

    } catch (error) {}

  }

  function formatPaymentAmount(amount) {

    return new Intl.NumberFormat('en-IN', {

      style: 'currency',
      currency: 'INR'

    }).format(Number(amount));

  }

  // =====================================================
  // GOOGLE APPS SCRIPT API
  // =====================================================

  async function apiRequest(data) {

    const controller = new AbortController();

    const timeout = setTimeout(() => {

      controller.abort();

    }, 45000);

    try {

      const response = await fetch(

        GOOGLE_SCRIPT_URL,

        {

          method: 'POST',

          redirect: 'follow',

          headers: {

            'Content-Type': 'text/plain;charset=utf-8'

          },

          body: JSON.stringify(data),

          signal: controller.signal

        }

      );

      if (!response.ok) {

        throw new Error(
          'Server error: ' + response.status
        );

      }

      return await response.json();

    } finally {

      clearTimeout(timeout);

    }

  }

  // =====================================================
  // MOBILE DRAWER
  // =====================================================

  function openDrawer() {
    setHidden('userDropdown', true);
    userProfileBtn?.setAttribute('aria-expanded', 'false');

    mobileDrawer?.classList.add('active');

    drawerOverlay?.classList.add('active');

    btnHamburger?.classList.add('active');

    btnHamburger?.setAttribute(
      'aria-expanded',
      'true'
    );

    document.body.classList.add('drawer-open');

  }

  function closeDrawer() {

    mobileDrawer?.classList.remove('active');

    drawerOverlay?.classList.remove('active');

    btnHamburger?.classList.remove('active');

    btnHamburger?.setAttribute(
      'aria-expanded',
      'false'
    );

    document.body.classList.remove('drawer-open');

  }

  btnHamburger?.addEventListener('click', () => {

    if (mobileDrawer?.classList.contains('active')) {

      closeDrawer();

    } else {

      openDrawer();

    }

  });

  btnCloseDrawer?.addEventListener(
    'click',
    closeDrawer
  );

  drawerOverlay?.addEventListener(
    'click',
    closeDrawer
  );

  $$('.drawer-nav-list a').forEach(link => {

    link.addEventListener('click', closeDrawer);

  });

  // =====================================================
  // MODAL MANAGEMENT
  // =====================================================

  function syncModalState() {

    const regularModalOpen = Boolean(

      document.querySelector('.modal-overlay.active')

    );

    const paymentPopupOpen = Boolean(

      paymentSuccessPopup &&
      !paymentSuccessPopup.hidden

    );

    document.body.classList.toggle(

      'modal-open',

      regularModalOpen || paymentPopupOpen

    );

  }

  function openModal(modal) {

    if (!modal) return;

    modal.hidden = false;

    modal.classList.add('active');

    modal.setAttribute('aria-hidden', 'false');

    syncModalState();

    const firstInput = Array.from(

      modal.querySelectorAll(
        'input:not([type="hidden"]):not([readonly])'
      )

    ).find(input => input.getClientRects().length);

    if (firstInput) {

      setTimeout(() => {

        if (modal.classList.contains('active')) {

          firstInput.focus();

        }

      }, 100);

    }

  }

  function closeModal(modal) {

    if (!modal) return;
    if (modal.id === 'creatorModal') { if (creatorBusy) return; creatorEpoch++; creatorClear(); }

    modal.classList.remove('active');

    modal.setAttribute('aria-hidden', 'true');

    if (modal === loginModal && !loggedInUser) {

      pendingUpload = false;

    }

    syncModalState();

  }

  // =====================================================
  // CLOSE MODALS
  // =====================================================

  $$('.btn-modal-close').forEach(button => {

    button.addEventListener('click', () => {

      closeModal(

        button.closest('.modal-overlay')

      );

    });

  });

  modalOverlays.forEach(overlay => {

    overlay.addEventListener('click', event => {

      if (event.target === overlay) {

        closeModal(overlay);

      }

    });

  });

  document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

      closeDrawer();

      modalOverlays.forEach(closeModal);

      closePaymentSuccessPopup();

      const contactPopup = $('contactSuccessPopup');

      if (contactPopup) {

        contactPopup.hidden = true;

      }

    }

  });

  // =====================================================
  // LOGIN STATUS
  // =====================================================

  function showLoginStatus(type, message) {

    if (!loginStatus) return;

    loginStatus.hidden = false;

    loginStatus.className =
      `login-status ${type}`;

    loginStatus.textContent = message;

  }

  // =====================================================
  // OPEN LOGIN FOR REGISTRATION
  // =====================================================

  function openLoginForUpload(message) {

    pendingUpload = true;

    loginPopupShown = true;

    clearTimeout(loginPopupTimer);

    closeDrawer();

    closeModal(uploadModal);

    if (!loginModal) {

      alert('Login form is unavailable.');

      return;

    }

    openModal(loginModal);

    showLoginStatus(

      'info',

      message ||
      'Please log in to your account before filling out the registration form.'

    );

  }

  // =====================================================
  // NORMAL LOGIN BUTTONS
  // =====================================================

  openLoginButtons.forEach(button => {

    button.addEventListener('click', event => {

      event.preventDefault();

      if (loggedInUser || restoringSession) return;

      loginPopupShown = true;

      clearTimeout(loginPopupTimer);

      closeDrawer();

      openModal(loginModal);

    });

  });

  // =====================================================
  // START UPLOADING VIDEOS - FIXED
  // =====================================================

  $$('.btn-open-upload').forEach(button => {

    button.disabled = false;

    button.removeAttribute('disabled');

    button.removeAttribute('aria-disabled');

  });

  // Event delegation supports all upload buttons

  document.addEventListener('click', async event => {

    const button = event.target.closest(
      '.btn-open-upload'
    );

    if (!button) return;

    event.preventDefault();

    if (paymentBusy || logoutBusy) return;

    closeDrawer();

    clearTimeout(loginPopupTimer);

    // Restore saved session if still loading

    if (!loggedInUser && restoringSession && sessionRestorePromise) {

      button.setAttribute('aria-busy', 'true');

      try {

        await sessionRestorePromise;

      } finally {

        button.removeAttribute('aria-busy');

      }

    }

    // A legacy saved session without a cached profile may need a network retry.
    if (!loggedInUser && storageGet(SESSION_KEY)) {
      if (!restoringSession) sessionRestorePromise = restoreLoginSession();
      openLoginForUpload('Saved session is being restored. If it cannot be verified, sign in again.');
      return;
    }
    if (!loggedInUser || !sessionToken) {

      openLoginForUpload();

      return;

    }

    // Open registration immediately

    pendingUpload = false;

    creatorOpen('upload', true);

  });

  // =====================================================
  // OTP RESEND COUNTDOWN
  // =====================================================

  function startResendTimer() {

    clearInterval(otpCountdown);

    resendDeadline = Date.now() + 60000;

    function updateCountdown() {

      const seconds = Math.max(

        0,

        Math.ceil(
          (resendDeadline - Date.now()) / 1000
        )

      );

      if (resendOtpBtn) {

        resendOtpBtn.disabled =
          seconds > 0 || loginBusy;

        resendOtpBtn.textContent = seconds > 0

          ? `Resend OTP in ${seconds}s`

          : 'Resend Verification Code';

      }

      if (seconds === 0) {

        clearInterval(otpCountdown);

      }

    }

    updateCountdown();

    otpCountdown = setInterval(
      updateCountdown,
      1000
    );

  }

  // =====================================================
  // SEND OTP
  // =====================================================

  async function sendLoginOtp() {

    if (

      loginBusy ||

      restoringSession ||

      !loginName ||

      !loginEmail ||

      !loginOtp ||

      !loginOtpSection ||

      !sendOtpBtn

    ) return;

    if (!loginName.value.trim()) {

      showLoginStatus(
        'error',
        'Please enter your full name.'
      );

      loginName.focus();

      return;

    }

    if (!loginName.reportValidity()) return;

    if (!loginEmail.reportValidity()) return;

    if (Date.now() < resendDeadline) return;

    const email = loginEmail.value

      .trim()

      .toLowerCase();

    loginBusy = true;

    sendOtpBtn.disabled = true;

    sendOtpBtn.textContent = 'Sending Code...';

    if (resendOtpBtn) {

      resendOtpBtn.disabled = true;

    }

    showLoginStatus(

      'loading',

      'Sending verification code to your email...'

    );

    try {

      const result = await apiRequest({

        action: 'sendOtp',

        email: email

      });

      if (result.success !== true) {

        showLoginStatus(

          'error',

          result.message || 'Unable to send OTP.'

        );

        return;

      }

      requestedEmail = email;

      loginEmail.readOnly = true;

      loginOtpSection.hidden = false;

      loginOtp.required = true;

      loginOtp.value = '';

      sendOtpBtn.hidden = true;

      startResendTimer();

      showLoginStatus(

        'success',

        'Verification code sent. Please check your inbox or spam folder.'

      );

      loginOtp.focus();

    } catch (error) {

      console.error('OTP Error:', error);

      showLoginStatus(

        'error',

        'Unable to send verification code. Please try again.'

      );

    } finally {

      loginBusy = false;

      sendOtpBtn.disabled = false;

      sendOtpBtn.textContent =
        'Send Verification Code';

      if (resendOtpBtn) {

        resendOtpBtn.disabled =
          Date.now() < resendDeadline;

      }

    }

  }

  sendOtpBtn?.addEventListener('click', event => {

    event.preventDefault();

    sendLoginOtp();

  });

  resendOtpBtn?.addEventListener('click', event => {

    event.preventDefault();

    sendLoginOtp();

  });

  loginOtp?.addEventListener('input', () => {

    loginOtp.value = loginOtp.value

      .replace(/\D/g, '')

      .slice(0, 6);

  });

  // =====================================================
  // SHOW LOGGED-IN USER
  // =====================================================

  function showLoggedInUser(user, persist = true) {
    if (persist && sessionToken && user?.id) {
      storageSet(PROFILE_KEY, JSON.stringify({id:user.id,name:user.name,email:user.email}));
    }
    document.documentElement.classList.remove('pa-session-restoring');

    loggedInUser = user;
    creatorWarmHistory();

    clearTimeout(loginPopupTimer);

    const name = String(user.name || 'User');

    const email = String(user.email || '');

    const initial = name.charAt(0).toUpperCase();

    openLoginButtons.forEach(button => {

      button.hidden = true;

    });

    // Desktop profile

    setHidden('navLoginBtn', true);

    setHidden('navUserProfile', false);

    setText('navUserName', profileNameMedia.matches ? Array.from(name.split(/\s+/)[0]).slice(0,6).join('') : name);
    userProfileBtn?.setAttribute('aria-label', name + ' — account menu');

    setText('userAvatar', initial);

    setText('dropdownUserName', name);

    setText('dropdownUserEmail', email);

    // Mobile profile

    setHidden('mobileLoginBtn', true);

    setHidden('mobileUserProfile', false);

    setText('mobileUserName', name);

    setText('mobileUserEmail', email);

    setText('mobileUserAvatar', initial);

    // Enable all upload buttons

    $$('.btn-open-upload').forEach(button => {

      button.disabled = false;

      button.removeAttribute('disabled');

      button.removeAttribute('aria-disabled');

    });

    if (loginModal?.classList.contains('active')) closeModal(loginModal);

  }

  // =====================================================
  // SHOW LOGGED-OUT USER
  // =====================================================

  function showLoggedOutUser() {
    creatorInvalidateHistory();
    creatorEpoch++; creatorBusy=false; closeModal($('creatorModal'));
    clearTimeout(restoreRetry);
    storageRemove(PROFILE_KEY);
    document.documentElement.classList.remove('pa-session-restoring');

    loggedInUser = null;

    sessionToken = '';

    pendingUpload = false;

    paymentAmountReady = false;

    paymentAmountRequest++;

    clearTimeout(paymentRetryTimer);

    closeModal(uploadModal);

    closePaymentSuccessPopup();

    openLoginButtons.forEach(button => {

      button.hidden = false;

    });

    setHidden('navLoginBtn', false);

    setHidden('navUserProfile', true);

    setHidden('mobileLoginBtn', false);

    setHidden('mobileUserProfile', true);

    setHidden('userDropdown', true);

    setText('navUserName', '');

    setText('userAvatar', '');

    setText('dropdownUserName', '');

    setText('dropdownUserEmail', '');

    setText('mobileUserName', '');

    setText('mobileUserEmail', '');

    setText('mobileUserAvatar', '');

    userProfileBtn?.setAttribute(

      'aria-expanded',

      'false'

    );

    uploadForm?.reset();

    if (registrationPayBtn) {

      registrationPayBtn.disabled = true;

    }

  }

  // =====================================================
  // RESET LOGIN FORM
  // =====================================================

  function resetLoginForm() {

    loginForm?.reset();

    clearInterval(otpCountdown);

    requestedEmail = '';

    resendDeadline = 0;

    if (loginEmail) {

      loginEmail.readOnly = false;

    }

    if (loginName) {

      loginName.required = true;

    }

    if (loginNameGroup) {

      loginNameGroup.hidden = false;

    }

    if (loginOtp) {

      loginOtp.required = false;

    }

    if (loginOtpSection) {

      loginOtpSection.hidden = true;

    }

    if (sendOtpBtn) {

      sendOtpBtn.hidden = false;

      sendOtpBtn.disabled = false;

      sendOtpBtn.textContent =
        'Send Verification Code';

    }

    if (resendOtpBtn) {

      resendOtpBtn.disabled = true;

      resendOtpBtn.textContent =
        'Resend Verification Code';

    }

    if (loginStatus) {

      loginStatus.hidden = true;

      loginStatus.textContent = '';

    }

  }

  // =====================================================
  // VERIFY OTP & AUTOMATIC REGISTRATION OPEN
  // =====================================================

  loginForm?.addEventListener(

    'submit',

    async event => {

      event.preventDefault();

      if (

        loginBusy ||

        restoringSession ||

        !loginOtpSection ||

        !loginOtp ||

        !verifyOtpBtn

      ) return;

      if (loginOtpSection.hidden) {

        sendLoginOtp();

        return;

      }

      if (!/^\d{6}$/.test(loginOtp.value.trim())) {

        showLoginStatus(

          'error',

          'Please enter your 6-digit verification code.'

        );

        return;

      }

      if (!loginForm.reportValidity()) return;

      loginBusy = true;

      verifyOtpBtn.disabled = true;

      verifyOtpBtn.textContent = 'Verifying...';

      showLoginStatus(

        'loading',

        'Verifying your email address...'

      );

      try {

        const result = await apiRequest({

          action: 'verifyOtp',

          email: requestedEmail,

          otp: loginOtp.value.trim(),

          name: loginName?.value.trim() || ''

        });

        if (result.needsName === true) {

          if (loginNameGroup) {

            loginNameGroup.hidden = false;

          }

          if (loginName) {

            loginName.required = true;

            loginName.focus();

          }

          showLoginStatus(

            'info',

            'Please enter your full name.'

          );

          return;

        }

        if (

          result.success !== true ||

          !result.token ||

          !result.user

        ) {

          showLoginStatus(

            'error',

            result.message || 'Verification failed.'

          );

          return;

        }

        // Store verified user session

        sessionToken = result.token;

        storageSet(

          SESSION_KEY,

          sessionToken

        );

        // Remember registration request

        const shouldOpenRegistration = pendingUpload;

        pendingUpload = false;

        showLoggedInUser(result.user);

        resetLoginForm();

        // IMPORTANT FIX:
        // Open registration immediately after login

        if (shouldOpenRegistration) {

          creatorOpen('upload', true);

        } else {

          checkPendingRegistrationPayment();

        }

      } catch (error) {

        console.error('Verification Error:', error);

        showLoginStatus(

          'error',

          'Unable to verify your code. Please try again.'

        );

      } finally {

        loginBusy = false;

        verifyOtpBtn.disabled = false;

        verifyOtpBtn.textContent =
          'Verify & Sign In';

        if (resendOtpBtn) {

          resendOtpBtn.disabled =
            Date.now() < resendDeadline;

        }

      }

    }

  );

  // =====================================================
  // USER PROFILE DROPDOWN
  // =====================================================

  userProfileBtn?.addEventListener('click', () => {

    if (!userDropdown) return;

    userDropdown.hidden = !userDropdown.hidden;

    userProfileBtn.setAttribute(

      'aria-expanded',

      String(!userDropdown.hidden)

    );

  });

  document.addEventListener('click', event => {

    if (

      userDropdown &&

      navUserProfile &&

      !navUserProfile.contains(event.target)

    ) {

      userDropdown.hidden = true;

      userProfileBtn?.setAttribute(

        'aria-expanded',

        'false'

      );

    }

  });

  // =====================================================
  // AUTO LOGIN POPUP AFTER 8 SECONDS
  // =====================================================

  function scheduleLoginPopup() {

    clearTimeout(loginPopupTimer);

    function tryOpeningLogin() {

      if (

        loggedInUser ||

        loginPopupShown ||

        !loginModal

      ) return;

      const isTyping = document.activeElement?.matches(

        'input, textarea, select, [contenteditable="true"]'

      );

      const contactPopup = $('contactSuccessPopup');

      if (

        document.hidden ||

        restoringSession ||

        isTyping ||

        document.body.classList.contains('modal-open') ||

        document.body.classList.contains('drawer-open') ||

        (contactPopup && !contactPopup.hidden)

      ) {

        loginPopupTimer = setTimeout(

          tryOpeningLogin,

          1500

        );

        return;

      }

      loginPopupShown = true;

      openModal(loginModal);

    }

    loginPopupTimer = setTimeout(

      tryOpeningLogin,

      8000

    );

  }

  // =====================================================
  // RESTORE SAVED LOGIN SESSION
  // =====================================================

  async function restoreLoginSession() {
    const token = storageGet(SESSION_KEY);
    if (!token) {
      document.documentElement.classList.remove('pa-session-restoring');
      storageRemove(PROFILE_KEY);
      scheduleLoginPopup();
      return;
    }
    if (restoringSession) return;
    clearTimeout(restoreRetry);
    restoringSession = true;
    // Cached profile is for display only. Every payment API verifies the token on the server.
    sessionToken = token;
    try {
      const profile = JSON.parse(storageGet(PROFILE_KEY) || 'null');
      if (profile?.id && typeof profile.name === 'string' && typeof profile.email === 'string') {
        showLoggedInUser(profile, false);
      }
    } catch (_) {}
    try {
      const result = await apiRequest({action:'checkSession',token});
      if (storageGet(SESSION_KEY) !== token || sessionToken !== token) return;
      if (result.success === true && result.user?.id) {
        showLoggedInUser(result.user);
        checkPendingRegistrationPayment();
        return;
      }
      // Only an explicit invalid/expired session is grounds to remove the saved login.
      const reason = String(result.message || '');
      if (result.loginRequired === true || result.success === false &&
          (!reason || /(?:invalid|expired|revoked|inactive|not found|not active|not valid).*session|session.*(?:invalid|expired|revoked|inactive|not found|not active|not valid)|invalid token|token.*expired|user.*(?:inactive|not found)|log in again|login required|not logged in/i.test(reason))) {
        storageRemove(SESSION_KEY);
        showLoggedOutUser();
        scheduleLoginPopup();
        return;
      }
      throw new Error(reason || 'Session verification unavailable');
    } catch (error) {
      console.warn('Session verification temporarily unavailable:',error.message);
      if (storageGet(SESSION_KEY) === token && sessionToken === token) {
        restoreRetry = setTimeout(() => { sessionRestorePromise = restoreLoginSession(); }, 15000);
        if (!loggedInUser) showLoginStatus('info','Restoring your saved session. Check your connection and try again.');
      }
    } finally {
      restoringSession = false;
      document.documentElement.classList.remove('pa-session-restoring');
    }
  }

  // =====================================================
  // LOGOUT
  // =====================================================

  async function logoutUser() {

    if (logoutBusy || paymentBusy) return;

    logoutBusy = true;

    if (logoutBtn) {

      logoutBtn.disabled = true;

    }

    if (mobileLogoutBtn) {

      mobileLogoutBtn.disabled = true;

    }

    try {

      if (sessionToken) {

        const result = await apiRequest({

          action: 'logout',

          token: sessionToken

        });

        if (result.success !== true) {

          throw new Error('Logout failed.');

        }

      }

      storageRemove(SESSION_KEY);

      showLoggedOutUser();

      resetLoginForm();

      closeDrawer();

      clearTimeout(loginPopupTimer);

      loginPopupShown = true;

      openModal(loginModal);

    } catch (error) {

      console.error('Logout Error:', error);

      alert(

        'Unable to log out. Please try again.'

      );

    } finally {

      logoutBusy = false;

      if (logoutBtn) {

        logoutBtn.disabled = false;

      }

      if (mobileLogoutBtn) {

        mobileLogoutBtn.disabled = false;

      }

    }

  }

  logoutBtn?.addEventListener(

    'click',

    logoutUser

  );

  mobileLogoutBtn?.addEventListener(

    'click',

    logoutUser

  );

  // =====================================================
  // OPEN REGISTRATION FORM - FIXED
  // =====================================================

  function openRegistrationForm() {

    if (!loggedInUser || !sessionToken) {

      openLoginForUpload();

      return;

    }

    const modal = $('uploadModal');

    if (!modal) {

      console.error(

        'uploadModal not found in HTML.'

      );

      alert('Registration form is unavailable.');

      return;

    }

    closeModal(loginModal);

    closePaymentSuccessPopup();

    const regName = $('regName');

    const regEmail = $('regEmail');

    // Auto-fill verified name

    if (regName) {

      regName.value = loggedInUser.name || '';

      regName.readOnly = true;

    }

    // Auto-fill verified email

    if (regEmail) {

      regEmail.value = loggedInUser.email || '';

      regEmail.readOnly = true;

    }

    if (registrationStatus) {

      registrationStatus.hidden = true;

    }

    // Open modal immediately

    modal.hidden = false;

    modal.classList.add('active');

    modal.setAttribute(

      'aria-hidden',

      'false'

    );

    document.body.classList.add('modal-open');

    openModal(modal);

    console.log('Registration modal opened.');

    // Payment details load independently

    loadRegistrationAmount();

  }

  // =====================================================
  // REGISTRATION STATUS
  // =====================================================

  function showRegistrationStatus(type, message) {

    let status = $('registrationStatus');

    if (!status && uploadForm) {

      status = document.createElement('div');

      status.id = 'registrationStatus';

      status.setAttribute('role', 'status');

      status.setAttribute('aria-live', 'polite');

      uploadForm.appendChild(status);

    }

    if (!status) return;

    status.hidden = false;

    status.className =
      `login-status ${type}`;

    status.textContent = message;

  }

  // =====================================================
  // LOAD PAYMENT AMOUNT
  // =====================================================

  $('regPhone')?.addEventListener('input', e => { e.target.value = e.target.value.replace(/[^0-9]/g,'').slice(0,10); });
  $('retryPaymentAmount')?.addEventListener('click', () => loadRegistrationAmount());
  function resetPayLabel() {
    if (!registrationPayBtn) return;
    const amount = registrationAmount?.textContent.trim() || '';
    registrationPayBtn.textContent = 'Pay & Complete Registration →';
  }
  async function loadRegistrationAmount() {
    setHidden('retryPaymentAmount', true);

    if (!loggedInUser || !sessionToken) return;

    const activeToken = sessionToken;

    const requestId = ++paymentAmountRequest;

    paymentAmountReady = false;

    if (registrationPayBtn) {

      registrationPayBtn.disabled = true;

      registrationPayBtn.textContent =
        'Loading Payment Details...';

    }

    setText('registrationAmount', 'Loading...');

    showRegistrationStatus(

      'loading',

      'Loading secure payment details...'

    );

    try {

      const result = await apiRequest({

        action: 'getPaymentAmount',

        token: activeToken

      });

      if (

        requestId !== paymentAmountRequest ||

        activeToken !== sessionToken

      ) return;

      if (result.loginRequired === true) {

        storageRemove(SESSION_KEY);

        showLoggedOutUser();

        openLoginForUpload(

          'Your session has expired. Please log in again.'

        );

        return;

      }

      if (

        result.success !== true ||

        !Number.isFinite(Number(result.amount)) ||

        Number(result.amount) <= 0

      ) {

        throw new Error(

          result.message ||
          'Unable to load registration fee.'

        );

      }

      if (Number(result.amount) !== 250) throw new Error('The payment fee is not configured correctly. Please contact support.');
      paymentAmountReady = true;

      setText(

        'registrationAmount',

        formatPaymentAmount(result.amount)

      );

      setHidden('registrationStatus', true);

    } catch (error) {

      if (

        requestId !== paymentAmountRequest ||

        activeToken !== sessionToken

      ) return;

      console.error(

        'Payment Amount Error:',

        error

      );

      setText('registrationAmount', 'Unavailable');
      setHidden('retryPaymentAmount', false);

      showRegistrationStatus(

        'error',

        error.message === 'Failed to fetch' ? 'Connection unavailable. Please retry.' : (error.message || 'Unable to load payment details. Please retry.')

      );

    } finally {

      if (

        requestId === paymentAmountRequest &&

        activeToken === sessionToken &&

        registrationPayBtn

      ) {

        updateRegistrationPayButton();

        resetPayLabel();

      }

    }

  }

  // =====================================================
  // REGISTRATION FORM SUBMISSION
  // =====================================================

  function registrationDetailsValid() {
    return Boolean(loggedInUser && sessionToken && $('regName')?.value.trim() && $('regEmail')?.value.trim() && /^[6-9]\d{9}$/.test($('regPhone')?.value.trim() || '') && $('phoneModel')?.value.trim() && $('phoneModel').value.trim().length <= 100 && ['yes','need'].includes($('headMount')?.value) && uploadForm?.checkValidity());
  }
  function updateRegistrationPayButton() {
    if (registrationPayBtn) registrationPayBtn.disabled = !registrationDetailsValid() || !paymentAmountReady || paymentBusy || checkingPayment || logoutBusy;
  }
  uploadForm?.addEventListener('input', updateRegistrationPayButton);
  uploadForm?.addEventListener('change', updateRegistrationPayButton);
  uploadForm?.addEventListener('submit', async event => {
    event.preventDefault();
    if (paymentBusy || checkingPayment || logoutBusy) return;
    if (!loggedInUser || !sessionToken) return openLoginForUpload();
    if (!uploadForm.reportValidity() || !registrationDetailsValid() || !paymentAmountReady) return;
    if (typeof window.Razorpay !== 'function') return showRegistrationStatus('error','Checkout unavailable. Refresh and retry.');
    const token = sessionToken;
    paymentBusy = true; updateRegistrationPayButton();
    registrationPayBtn.textContent = 'Preparing Secure Payment...';
    const release = () => { paymentBusy = false; resetPayLabel(); updateRegistrationPayButton(); };
    try {
      const result = await apiRequest({action:'createRegistrationPayment',token,phone:$('regPhone').value.trim(),phoneModel:$('phoneModel').value.trim(),headMount:$('headMount').value});
      if (token !== sessionToken) { release(); return; }
      if (!result.success) throw new Error(result.message || 'Payment unavailable.');
      if (result.paid) { showPaymentSuccess(result); release(); return; }
      if (!result.registrationId || Number(result.amount)!==250) throw new Error('Invalid payment configuration.');
      storageSet(pendingPaymentKey(),result.registrationId);
      // Existing pending payment links remain payable; never create a second order for them.
      if (result.paymentUrl) {
        const u = new URL(result.paymentUrl);
        if (u.protocol !== 'https:' || u.username || u.password || !['rzp.io','razorpay.com','pages.razorpay.com','pay.razorpay.com'].includes(u.hostname)) throw new Error('Invalid checkout URL.');
        location.assign(u.href); return;
      }
      if (!result.orderId || !result.keyId || result.amountPaise!==25000 || result.currency!=='INR') throw new Error('Invalid checkout order.');
      let verifying = false;
      const checkout = new window.Razorpay({key:result.keyId,order_id:result.orderId,amount:result.amountPaise,currency:'INR',name:'Plus AI',description:'Training & Development Fee',prefill:{name:loggedInUser.name,email:loggedInUser.email,contact:'+91'+$('regPhone').value.trim()},theme:{color:'#028853'},retry:{enabled:true},modal:{ondismiss(){if(verifying)return;release();showRegistrationStatus('info','Checkout closed. Checking payment status...');checkPendingRegistrationPayment();}},handler:async response=>{
        verifying=true;
        showRegistrationStatus('loading','Verifying payment. Please do not pay again.');
        try {
          const verified=await apiRequest({action:'verifyRegistrationPayment',token,registrationId:result.registrationId,razorpay_order_id:response.razorpay_order_id,razorpay_payment_id:response.razorpay_payment_id,razorpay_signature:response.razorpay_signature});
          if(token!==sessionToken)return;
          if(verified.success && verified.paid)showPaymentSuccess(verified);
          else showRegistrationStatus('info','Payment confirmation pending. Please do not pay again.');
        } catch (_) {showRegistrationStatus('info','Payment confirmation pending. Please do not pay again.');}
        finally {release();if(token===sessionToken && storageGet(pendingPaymentKey()))checkPendingRegistrationPayment();}
      }});
      checkout.on('payment.failed',()=>showRegistrationStatus('error','Payment attempt failed. Retry in checkout.'));
      checkout.open();
    } catch(error){release();showRegistrationStatus('error',error.message || 'Payment service unavailable.');}
  });

  // =====================================================
  // PAYMENT SUCCESS POPUP
  // =====================================================

  function showPaymentSuccess(result) {

    // Only show success after backend verification

    if (

      result.success !== true ||

      result.paid !== true ||

      !result.paymentId ||

      !result.registrationId ||

      !Number.isFinite(Number(result.amount)) ||

      Number(result.amount) <= 0

    ) return;

    clearTimeout(paymentRetryTimer);
    creatorInvalidateHistory();
    closeModal(creatorModal);
    window.scrollTo({top: 0, behavior: 'instant'});

    pendingUpload = false;

    paymentAmountReady = false;

    paymentAmountRequest++;

    closeModal(uploadModal);

    closeModal(loginModal);

    if (!paymentSuccessPopup) {

      alert(

        'Payment verified successfully. Payment ID: ' +

        result.paymentId

      );

    } else {

      setText(

        'paidAmount',

        formatPaymentAmount(result.amount)

      );

      setText(

        'paidRegistrationId',

        result.registrationId

      );

      setText(

        'paidPaymentId',

        result.paymentId

      );

      setText(

        'paymentReceiptMessage',

        result.customerEmailSent === true
          ? '✓ Your payment receipt has been sent to your email.'
          : 'Your payment is confirmed. Receipt email is pending; please do not pay again.'

      );

      const approved = String(result.approvalStatus || '').trim().toLowerCase() === 'approved';
      setText('paidApprovalStatus', approved ? 'Approved' : (result.approvalStatus || 'Pending Approval'));
      setText('paidNextSteps', approved
        ? 'Your account is approved. On the home page, click Start Uploading Videos to record a new video or upload from your device.'
        : 'Your registration has been submitted. Once approved, click Start Uploading Videos on the home page to record or upload your videos.');
      paymentSuccessPopup.hidden = false;

      syncModalState();

      $('closePaymentPopup')?.focus();

    }

    clearTimeout(loginPopupTimer);

    loginPopupShown = true;

    storageRemove(pendingPaymentKey());
    storageRemove(PAYMENT_STORAGE_KEY);

    uploadForm?.reset();

    if (registrationPayBtn) {

      registrationPayBtn.disabled = true;

    }

    cleanPaymentCallbackUrl();

  }

  // =====================================================
  // CLOSE PAYMENT SUCCESS POPUP
  // =====================================================

  function closePaymentSuccessPopup() {

    if (paymentSuccessPopup) {

      paymentSuccessPopup.hidden = true;

    }

    syncModalState();

  }

  function returnHomeAfterPayment() {
    closePaymentSuccessPopup();
    closeDrawer();
    cleanPaymentCallbackUrl();
    window.scrollTo({top: 0, behavior: 'smooth'});
    document.querySelector('#home .btn-open-upload')?.focus({preventScroll:true});
  }
  $('closePaymentPopup')?.addEventListener('click', returnHomeAfterPayment);
  $('dismissPaymentPopup')?.addEventListener('click', returnHomeAfterPayment);

  paymentSuccessPopup?.addEventListener(

    'click',

    event => {

      if (event.target === paymentSuccessPopup) {

        closePaymentSuccessPopup();

      }

    }

  );

  // =====================================================
  // CLEAN RAZORPAY CALLBACK URL
  // =====================================================

  function cleanPaymentCallbackUrl() {

    const url = new URL(

      window.location.href

    );

    [

      'razorpay_order_id',
       'razorpay_payment_id',

      'razorpay_payment_link_id',

      'razorpay_payment_link_reference_id',

      'razorpay_payment_link_status',

      'razorpay_signature'

    ].forEach(key => {

      url.searchParams.delete(key);

    });

    history.replaceState(

      {},

      document.title,

      url.href

    );

  }

  // =====================================================
  // VERIFY PAYMENT AFTER RAZORPAY RETURN
  // =====================================================

  async function checkPendingRegistrationPayment(

    retryCount = 0

  ) {

    if (

      checkingPayment ||

      paymentBusy ||

      !loggedInUser ||

      !sessionToken

    ) return false;

    const params = new URLSearchParams(

      window.location.search

    );

    const callbackReference = params.get(

      'razorpay_payment_link_reference_id'

    );

    const savedReference = storageGet(

      pendingPaymentKey()

    ) || storageGet(PAYMENT_STORAGE_KEY);

    const registrationId =

      callbackReference || savedReference;

    if (!registrationId) return false;

    if (!/^PAI-R-[a-fA-F0-9]{32}$/.test(registrationId)) {

      return false;

    }

    checkingPayment = true;
    updateRegistrationPayButton();

    const activeToken = sessionToken;

    try {

      const result = await apiRequest({

        action: 'verifyRegistrationPayment',

        registrationId: registrationId,

        token: activeToken

      });

      if (activeToken !== sessionToken) {

        return false;

      }

      if (result.loginRequired === true) {

        storageRemove(SESSION_KEY);

        showLoggedOutUser();

        openLoginForUpload(

          'Please log in again to verify your payment.'

        );

        return false;

      }

      // Verified payment success

      if (

        result.success === true &&

        result.paid === true

      ) {

        showPaymentSuccess(result);

        return true;

      }

      // Pending payment confirmation

      if (

        result.success === true &&

        result.paid === false &&

        (params.has('razorpay_payment_id') || Boolean(savedReference))

      ) {

        if (retryCount < 5) {

          clearTimeout(paymentRetryTimer);

          paymentRetryTimer = setTimeout(() => {

            checkPendingRegistrationPayment(

              retryCount + 1

            );

          }, 5000);

        } else {

          alert(

            'Your payment is awaiting confirmation. Please do not pay again. Contact support if confirmation does not arrive.'

          );

        }

        return false;

      }

      if (

        result.success !== true &&

        (params.has('razorpay_payment_id') || Boolean(savedReference))

      ) {

        alert(

          result.message ||

          'Unable to verify your payment. Please contact support before paying again.'

        );

      }

      return false;

    } catch (error) {

      console.error(

        'Payment Verification Error:',

        error

      );

      if (

        activeToken === sessionToken &&

        (params.has('razorpay_payment_id') || Boolean(savedReference)) &&

        retryCount < 5

      ) {

        clearTimeout(paymentRetryTimer);

        paymentRetryTimer = setTimeout(() => {

          checkPendingRegistrationPayment(

            retryCount + 1

          );

        }, 5000);

      } else if (

        activeToken === sessionToken &&

        (params.has('razorpay_payment_id') || Boolean(savedReference))

      ) {

        alert(

          'Payment verification is unavailable. Please do not pay again.'

        );

      }

      return false;

    } finally {

      checkingPayment = false;
      updateRegistrationPayButton();

    }

  }

  // Recheck payment when user returns to website

  document.addEventListener(

    'visibilitychange',

    () => {

      if (!document.hidden && loggedInUser) {

        checkPendingRegistrationPayment();

      }

    }

  );

  window.addEventListener('pageshow', event => {

    if (event.persisted) {

      paymentBusy = false;

      checkPendingRegistrationPayment();

      if (registrationPayBtn) {

        updateRegistrationPayButton();

        resetPayLabel();

      }

    }

  });

  // =====================================================
  // FAQ ACCORDION
  // =====================================================

  faqQuestions.forEach(button => {

    button.addEventListener('click', () => {

      const item = button.closest('.faq-item');

      if (!item) return;

      const isExpanded =

        button.getAttribute('aria-expanded') === 'true';

      $$('.faq-item.active').forEach(openItem => {

        if (openItem !== item) {

          openItem.classList.remove('active');

          openItem

            .querySelector('.faq-question')

            ?.setAttribute(

              'aria-expanded',

              'false'

            );

        }

      });

      item.classList.toggle(

        'active',

        !isExpanded

      );

      button.setAttribute(

        'aria-expanded',

        String(!isExpanded)

      );

    });

  });

  // =====================================================
  // VIDEO TASKS FILTER
  // =====================================================

  const tasksMore = $('tasksMore');

  function getInitialTaskCount() {

    if (window.innerWidth <= 600) return 3;

    if (window.innerWidth <= 991) return 4;

    return 6;

  }

  let activeTaskFilter = 'all';

  let tasksExpanded = false;

  function renderTasks() {

    const initialCount = getInitialTaskCount();

    const matching = taskCards.filter(card =>

      activeTaskFilter === 'all' ||

      card.dataset.category === activeTaskFilter

    );

    taskCards.forEach(card => {

      card.hidden = true;

    });

    matching.slice(

      0,

      tasksExpanded

        ? matching.length

        : initialCount

    ).forEach(card => {

      card.hidden = false;

    });

    if (tasksMore) {

      tasksMore.hidden =

        matching.length <= initialCount;

      tasksMore.setAttribute(

        'aria-expanded',

        String(tasksExpanded)

      );

      tasksMore.innerHTML = tasksExpanded

        ? 'Show Less <span aria-hidden="true">↑</span>'

        : 'Show More <span aria-hidden="true">↓</span>';

    }

  }

  taskFilterBtns.forEach(button => {

    button.addEventListener('click', () => {

      taskFilterBtns.forEach(btn => {

        btn.classList.toggle(

          'active',

          btn === button

        );

        btn.setAttribute(

          'aria-pressed',

          String(btn === button)

        );

      });

      activeTaskFilter = button.dataset.filter;

      tasksExpanded = false;

      renderTasks();

    });

  });

  tasksMore?.addEventListener('click', () => {

    tasksExpanded = !tasksExpanded;

    renderTasks();

  });

  renderTasks();

  let previousTaskCount = getInitialTaskCount();

  window.addEventListener('resize', () => {

    const count = getInitialTaskCount();

    if (count !== previousTaskCount) {

      previousTaskCount = count;

      renderTasks();

    }

  });

  // =====================================================
  // SAMPLE VIDEO AUTOPLAY
  // =====================================================

  {

    const section = $('sample-videos');

    const videos = $$('.sample-video-card video');

    const reducedMotion = window.matchMedia(

      '(prefers-reduced-motion: reduce)'

    );

    const hover = window.matchMedia(

      '(hover: hover)'

    );

    let current = 0;

    let visible = false;

    let enabled = true;

    function pauseAll(except) {

      videos.forEach(video => {

        if (video !== except) {

          video.pause();

        }

      });

    }

    function play(index) {

      if (

        !videos.length ||

        !visible ||

        document.hidden ||

        reducedMotion.matches ||

        !enabled

      ) return;

      current = index % videos.length;

      const video = videos[current];

      pauseAll(video);

      if (!video.paused) return;

      video.muted = true;

      if (video.ended) {

        video.currentTime = 0;

      }

      video.play().catch(() => {});

    }

    videos.forEach((video, index) => {

      const card = video.closest(

        '.sample-video-card'

      );

      video.muted = true;

      video.defaultMuted = true;

      video.playsInline = true;

      video.autoplay = false;

      video.loop = false;

      video.addEventListener('play', () => {

        current = index;

        pauseAll(video);

        card?.classList.add('is-playing');

      });

      video.addEventListener('pause', () => {

        card?.classList.remove('is-playing');

      });

      video.addEventListener('ended', () => {

        card?.classList.remove('is-playing');

        play(index + 1);

      });

      card?.addEventListener('mouseenter', () => {

        if (hover.matches) {

          play(index);

        }

      });

    });

    function checkVisibility() {

      if (!section) return;

      const rect = section.getBoundingClientRect();

      const next =

        rect.bottom > 0 &&

        rect.top < window.innerHeight;

      if (next === visible) return;

      visible = next;

      if (visible) {

        play(current);

      } else {

        pauseAll();

      }

    }

    if (section && videos.length) {

      if ('IntersectionObserver' in window) {

        const observer = new IntersectionObserver(

          entries => {

            visible = entries[0].isIntersecting;

            if (visible) {

              play(current);

            } else {

              pauseAll();

            }

          }

        );

        observer.observe(section);

      } else {

        window.addEventListener(

          'scroll',

          checkVisibility,

          { passive: true }

        );

        window.addEventListener(

          'resize',

          checkVisibility

        );

        checkVisibility();

      }

    }

    document.addEventListener(

      'visibilitychange',

      () => {

        if (document.hidden) {

          pauseAll();

        } else {

          play(current);

        }

      }

    );

    const onMotionChange = () => {

      if (reducedMotion.matches) {

        pauseAll();

      } else {

        play(current);

      }

    };

    if (reducedMotion.addEventListener) {

      reducedMotion.addEventListener(

        'change',

        onMotionChange

      );

    } else if (reducedMotion.addListener) {

      reducedMotion.addListener(onMotionChange);

    }

    window.setSampleAutoplay = value => {

      enabled = Boolean(value);

      if (enabled) {

        play(current);

      } else {

        pauseAll();

      }

    };

  }

  // =====================================================
  // NAVBAR RESPONSIVE MANAGEMENT
  // =====================================================

  const sections = $$('section[id]');

  const desktopNavLinks = $$(

    '.nav-links a, .drawer-nav-list a'

  );

  function syncHeader() {

    if (navbar) {

      document.documentElement.style.setProperty(

        '--nav-height',

        `${navbar.offsetHeight}px`

      );

    }

  }

  syncHeader();

  if (navbar && 'ResizeObserver' in window) {

    new ResizeObserver(syncHeader)

      .observe(navbar);

  }

  window.addEventListener('resize', () => {

    syncHeader();

    if (window.innerWidth > 1100) {

      closeDrawer();

    }

    handleScroll();

  });

  // =====================================================
  // SCROLL EFFECT
  // =====================================================

  let lastActiveSection;
  // Keep the navbar fixed; dismiss only the mobile drawer on scroll.
  const mobileNavMedia = window.matchMedia('(max-width: 1100px)');
  let drawerScrollAnchor = Math.max(0, window.scrollY || 0);
  function updateMobileMenu(y) {
    y = Math.max(0, y || 0);
    if (mobileNavMedia.matches && mobileDrawer?.classList.contains('active') && Math.abs(y - drawerScrollAnchor) >= 12) {
      closeDrawer();
    }
    if (!mobileDrawer?.classList.contains('active') || Math.abs(y - drawerScrollAnchor) >= 12) drawerScrollAnchor = y;
  }
  // The page is scroll-locked while the drawer is open, so also detect gestures.
  [mobileDrawer, drawerOverlay].filter(Boolean).forEach(surface => {
    let start = null;
    surface.addEventListener('touchstart', event => {
      const t = event.touches[0];
      start = event.touches.length === 1 && t ? {x:t.clientX,y:t.clientY} : null;
    }, {passive:true});
    surface.addEventListener('touchmove', event => {
      if (!start || !mobileNavMedia.matches || !mobileDrawer?.classList.contains('active')) return;
      const t = event.touches[0];
      if (!t || event.touches.length !== 1) { start = null; return; }
      const dx = t.clientX - start.x, dy = t.clientY - start.y;
      // Preserve normal scrolling if the menu content exceeds the viewport.
      if (surface === mobileDrawer && mobileDrawer.scrollHeight > mobileDrawer.clientHeight + 2) return;
      if (Math.abs(dy) > 35 && Math.abs(dy) > Math.abs(dx)) { start = null; closeDrawer(); }
    }, {passive:true});
    surface.addEventListener('touchend', () => { start = null; }, {passive:true});
    surface.addEventListener('touchcancel', () => { start = null; }, {passive:true});
    surface.addEventListener('wheel', event => {
      if (!mobileNavMedia.matches || !mobileDrawer?.classList.contains('active')) return;
      if (surface === mobileDrawer && mobileDrawer.scrollHeight > mobileDrawer.clientHeight + 2) return;
      if (Math.abs(event.deltaY) > 8) closeDrawer();
    }, {passive:true});
  });

  function handleScroll() {

    const scrollY =

      window.pageYOffset ||

      document.documentElement.scrollTop;

    updateMobileMenu(scrollY);

    navbar?.classList.toggle(

      'scrolled',

      scrollY > 20

    );

    if (mobileStickyBar && heroSection) {

      const heroBottom =

        heroSection.offsetTop +

        heroSection.offsetHeight;

      mobileStickyBar.classList.toggle(

        'visible',

        scrollY > heroBottom - 200

      );

    }

    const offset =

      (navbar?.offsetHeight || 68) + 24;

    let current = sections[0]?.id;

    sections.forEach(section => {

      if (

        section.getBoundingClientRect().top <= offset

      ) {

        current = section.id;

      }

    });

    if (

      scrollY + window.innerHeight >=

      document.documentElement.scrollHeight - 8

    ) {

      current = 'contact';

    }

    if (current === lastActiveSection) return;
    lastActiveSection = current;
    desktopNavLinks.forEach(link => {

      const active =

        link.getAttribute('href') === `#${current}`;

      link.classList.toggle(

        'active',

        active

      );

      if (active) {

        link.setAttribute(

          'aria-current',

          'location'

        );

      } else {

        link.removeAttribute('aria-current');

      }

    });

  }

  let scrollTicking = false;

  window.addEventListener(

    'scroll',

    () => {

      if (scrollTicking) return;

      scrollTicking = true;

      requestAnimationFrame(() => {

        handleScroll();

        scrollTicking = false;

      });

    },

    { passive: true }

  );

  handleScroll();

  // =====================================================
  // CONTACT FORM
  // GOOGLE SHEETS + EMAIL
  // =====================================================

  const contactForm = $('contactForm');

  if (contactForm) {

    const button =

      $('contactSubmitBtn') ||

      contactForm.querySelector(

        'button[type="submit"]'

      );

    let status = $('contactFormStatus');

    if (!status) {

      status = document.createElement('div');

      status.id = 'contactFormStatus';

      status.hidden = true;

      status.setAttribute('role', 'status');

      status.setAttribute(

        'aria-live',

        'polite'

      );

      contactForm.appendChild(status);

    }

    let isSubmitting = false;

    function showContactStatus(type, message) {

      status.className =

        `contact-form-status ${type}`;

      status.hidden = false;

      status.textContent = message;

    }

    contactForm.addEventListener(

      'submit',

      async event => {

        event.preventDefault();

        if (

          isSubmitting ||

          !contactForm.reportValidity()

        ) return;

        const fields = new FormData(contactForm);

        const data = Object.fromEntries(

          [

            'name',

            'email',

            'phone',

            'message',

            'website'

          ].map(key => [

            key,

            String(fields.get(key) || '').trim()

          ])

        );

        // Anti-spam honeypot

        if (data.website) {

          showContactStatus(

            'error',

            'Invalid submission.'

          );

          return;

        }

        // Validate form data

        if (

          !data.name ||

          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||

          !/^[6-9]\d{9}$/.test(data.phone) ||

          !data.message ||

          data.name.length > 100 ||

          data.email.length > 254 ||

          data.message.length > 2000

        ) {

          showContactStatus(

            'error',

            'Please enter valid contact details.'

          );

          return;

        }

        isSubmitting = true;

        const originalButtonHTML =

          button?.innerHTML || 'Submit Message';

        if (button) {

          button.disabled = true;

          button.classList.add('is-loading');

          button.innerHTML = `

            <span class="contact-loader"
                  aria-hidden="true"></span>

            <span>Sending Message...</span>

          `;

        }

        showContactStatus(

          'loading',

          'Please wait while we submit your inquiry.'

        );

        try {

          const result = await apiRequest(data);

          if (result.success === true) {

            contactForm.reset();

            const popup = $('contactSuccessPopup');

            if (popup) {

              status.hidden = true;

              status.textContent = '';

              showContactSuccessPopup();

            } else {

              showContactStatus(

                'success',

                'Thank you! Your message has been received.'

              );

            }

          } else {

            showContactStatus(

              'error',

              result.message ||

              'Unable to submit your message.'

            );

          }

        } catch (error) {

          console.error(

            'Contact Submission Error:',

            error

          );

          showContactStatus(

            'error',

            'We could not confirm your submission. Please check your email before trying again.'

          );

        } finally {

          isSubmitting = false;

          if (button) {

            button.disabled = false;

            button.classList.remove('is-loading');

            button.innerHTML = originalButtonHTML;

          }

        }

      }

    );

  }

  // Creator video tools (private, server-authorized)
  const creatorModal = $('creatorModal');
  let creatorCameraEpoch = 0;
  let creatorMode = 'upload', creatorBlob = null, creatorUrl = '', creatorStream = null, creatorRecorder = null, creatorTimer = null, creatorEpoch = 0, creatorBusy = false, creatorFacing = 'environment', creatorRequestId = '', creatorAllowed = false;
  const creatorHistoryUrls = new Set();
  const creatorChunkBytes = 4 * 1024 * 1024;
  // Session-only metadata cache; never cache private video bytes or tokens on disk.
  let creatorHistoryCache = null, creatorHistoryFlight = null, creatorHistoryGeneration = 0;
  function creatorInvalidateHistory() { creatorHistoryGeneration++; creatorHistoryCache = null; creatorHistoryFlight = null; }
  function creatorFetchHistory() {
    const token = sessionToken, generation = creatorHistoryGeneration;
    if (!token) return Promise.reject(Error('Please sign in.'));
    if (creatorHistoryFlight?.token === token) return creatorHistoryFlight.promise;
    const flight = {token};
    flight.promise = creatorCall('listCreatorVideos').then(r => {
      if (token !== sessionToken || generation !== creatorHistoryGeneration) throw Error('Session changed.');
      if (r.allowed === false) { creatorHistoryCache = null; return r; }
      if (!Array.isArray(r.videos)) throw Error('Invalid history response.');
      creatorHistoryCache = {token, videos:r.videos, time:Date.now()}; return r;
    }).finally(() => { if (creatorHistoryFlight === flight) creatorHistoryFlight = null; });
    creatorHistoryFlight = flight; return flight.promise;
  }
  function creatorWarmHistory() {
    const token = sessionToken;
    if (!token) return;
    setTimeout(() => { if (sessionToken === token && loggedInUser && !creatorBusy && !creatorHistoryCache && !creatorHistoryFlight) creatorFetchHistory().catch(()=>{}); }, 600);
  }

  let creatorToastTimer;
  function creatorToast(type, title, message, persistent = false) {
    const wrap = $('creatorToastWrap'); if (!wrap) return;
    clearTimeout(creatorToastTimer);
    const card = document.createElement('div'); card.className = 'creator-toast ' + type;
    const icon = document.createElement('span'); icon.className = 'creator-toast-symbol'; icon.setAttribute('aria-hidden','true'); icon.textContent = {success:'✓',error:'!',info:'i',warning:'!'}[type] || 'i';
    const text = document.createElement('div'); const heading = document.createElement('strong'); heading.textContent = title;
    const detail = document.createElement('p'); detail.textContent = message; text.append(heading,detail);
    const close = document.createElement('button'); close.type = 'button'; close.textContent = '×'; close.setAttribute('aria-label','Dismiss notification'); close.onclick = () => card.remove();
    card.append(icon,text,close); wrap.replaceChildren(card);
    if (!persistent) creatorToastTimer = setTimeout(() => card.remove(), 4000);
  }
  function creatorStatus(message, error = false) { $('creatorStatus').textContent = message; $('creatorStatus').dataset.error = String(error); if(error) creatorToast('error','Unable to complete action',message); }
  function creatorStopCamera() {
    creatorCameraEpoch++;
    clearInterval(creatorTimer);
    if (creatorRecorder && creatorRecorder.state !== 'inactive') { creatorRecorder.onstop = null; creatorRecorder.stop(); }
    creatorRecorder = null;
    creatorStream?.getTracks().forEach(t => t.stop()); creatorStream = null;
    $('creatorPreview').srcObject = null; setHidden('creatorCameraPlaceholder',false); creatorModal.classList.remove('is-recording');
    $('creatorStart').disabled = true; $('creatorStop').disabled = true;
  }
  function creatorClear() {
    $('creatorToastWrap')?.replaceChildren(); clearTimeout(creatorToastTimer); creatorStopCamera(); creatorAllowed = false; creatorBlob = null; creatorRequestId = '';
    if (creatorUrl) URL.revokeObjectURL(creatorUrl); creatorUrl = '';
    const v = $('creatorPreview'); v.pause(); v.removeAttribute('src'); v.load(); v.hidden = true;
    creatorHistoryUrls.forEach(u => URL.revokeObjectURL(u)); creatorHistoryUrls.clear(); $('creatorList').replaceChildren();
    $('creatorFile').value = ''; for(const id of ['creatorFile','creatorTask','creatorConsent','creatorCamera','creatorSwitch']) $(id).disabled=false; $('creatorConsent').checked = false; $('creatorFileInfo').textContent = ''; $('creatorTimer').textContent = '00:00'; $('creatorProgress').hidden = true; $('creatorSubmit').disabled = true;
  }
  function creatorUpdateSubmit() {
    $('creatorSubmit').disabled = creatorBusy || !creatorAllowed || !creatorBlob || !$('creatorTask').value || !$('creatorConsent').checked;
    for (const id of ['creatorFile','creatorTask','creatorConsent','creatorCamera','creatorSwitch']) $(id).disabled = creatorBusy;
  }
  function creatorSelectBlob(blob, recorded = false) {
    if (creatorUrl) URL.revokeObjectURL(creatorUrl); creatorUrl = ''; creatorBlob = null;
    const mime = (blob.type || '').split(';')[0];
    if (!blob.size || !['video/mp4','video/webm'].includes(mime)) { creatorStatus('Choose a non-empty MP4 or WebM video.', true); $('creatorPreview').hidden=true; $('creatorPreview').removeAttribute('src'); $('creatorFileInfo').textContent=''; creatorUpdateSubmit(); return; }
    creatorBlob = blob; creatorRequestId = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>b.toString(16).padStart(2,'0')).join('');
    creatorUrl = URL.createObjectURL(blob); const v = $('creatorPreview'); v.srcObject = null; v.src = creatorUrl; v.muted = false; v.controls = true; v.hidden = false;
    $('creatorFileInfo').textContent = (blob.size / 1048576).toFixed(2) + ' MB · Ready for preview'; creatorStatus('Review your video before submitting.'); creatorToast('success',recorded?'Recording completed':'Video selected', 'Your video is ready to preview and submit.'); creatorUpdateSubmit();
  }
  async function creatorCall(action, extra = {}) { const token = sessionToken; if (!token) throw Error('Please sign in.'); const r = await apiRequest({action,token,...extra}); if (sessionToken !== token) throw Error('Account changed.'); if (!r.success) throw Error(r.message || 'Request failed.'); return r; }
  async function creatorOpen(mode, fromHero = false) {
    if (creatorBusy) return;
    if (!loggedInUser || !sessionToken) { openLoginForUpload(); return; }
    const alreadyAllowed = !fromHero && creatorAllowed && creatorModal.classList.contains('active');
    const epoch = ++creatorEpoch; creatorClear(); creatorMode = mode;
    closeDrawer(); setHidden('userDropdown',true); userProfileBtn?.setAttribute('aria-expanded','false'); closeModal(uploadModal); closePaymentSuccessPopup();
    $('creatorTitle').textContent = 'Checking registration';
    setHidden('creatorTabs',true);
    creatorModal.querySelectorAll('.creator-tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.creator===mode)));
    setHidden('creatorWork',true); setHidden('creatorHistory',true); setHidden('creatorRegistrationNotice',true); setHidden('creatorRetry',true); creatorStatus('Checking account access…'); openModal(creatorModal);
    if (alreadyAllowed) { creatorAllowed=true; $('creatorTitle').textContent={upload:'Upload Video',record:'Record Video',history:'My Videos'}[mode]; setHidden('creatorTabs',false); creatorStatus('Your account is approved.'); if(mode==='history'){setHidden('creatorHistory',false);return creatorLoadHistory(epoch);} setHidden('creatorWork',false);setHidden('creatorFileArea',mode!=='upload');setHidden('creatorCameraArea',mode!=='record');return; }
    try { const r = await creatorCall('creatorAccess', {purpose:'registration'}); if(epoch!==creatorEpoch)return;
      if (!r.allowed) { creatorShowRegistrationState(r); return; }
      creatorAllowed = true; $('creatorTitle').textContent = {upload:'Upload Video',record:'Record Video',history:'My Videos'}[mode]; setHidden('creatorTabs',false); creatorStatus('Your account is approved.');
      if(mode==='history'){setHidden('creatorHistory',false);await creatorLoadHistory(epoch);}else{setHidden('creatorWork',false);setHidden('creatorFileArea',mode!=='upload');setHidden('creatorCameraArea',mode!=='record');}
    } catch(e){if(epoch===creatorEpoch){ $('creatorTitle').textContent = 'Registration & payment'; creatorStatus('We could not verify your registration right now. If you have not paid, complete registration below. If you already paid, check again before making another payment.',true); setHidden('creatorRegistrationNotice',false); setHidden('creatorRegister',false); setHidden('creatorRetry',false); console.warn('Creator access check:',e.message); }}
  }
  function creatorShowRegistrationState(r) {
    creatorAllowed=false;
    setHidden('creatorTabs',true); setHidden('creatorWork',true); setHidden('creatorHistory',true);
    const unpaid=r.state==='registration';
    $('creatorTitle').textContent=unpaid?'Registration Required':'Approval pending';
    creatorStatus(r.message);
    setHidden('creatorRegistrationNotice',!unpaid);
    setHidden('creatorRegister',!unpaid);
    setHidden('creatorRetry',true);
  }
  function creatorRenderHistory(videos, epoch) {
    creatorHistoryUrls.forEach(u=>URL.revokeObjectURL(u)); creatorHistoryUrls.clear();
    const fragment = document.createDocumentFragment();
      for(const item of videos){const card=document.createElement('article');card.className='creator-list-item';const title=document.createElement('strong');title.textContent=item.task;const meta=document.createElement('small');meta.textContent=new Date(item.date).toLocaleString()+' · '+item.status+' · '+(item.bytes/1048576).toFixed(2)+' MB';const note=document.createElement('p');note.textContent=item.note||'';const btn=document.createElement('button');btn.type='button';btn.textContent='Preview video';card.append(title,meta,note,btn);fragment.append(card);btn.addEventListener('click',async()=>{btn.disabled=true;btn.textContent='Loading…';try{const parts=[];let offset=0,mime='';const token=sessionToken;
      while(true){
        const x=await creatorCall('readCreatorVideo',{id:item.id,offset});
        if(epoch!==creatorEpoch||token!==sessionToken||!card.isConnected)return;
        const raw=atob(x.base64),bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        if(!bytes.length||x.offset!==offset+bytes.length)throw Error('Invalid preview data.');
        parts.push(bytes);mime=x.mime;offset=x.offset;
        btn.textContent='Loading '+Math.floor(offset/x.total*100)+'%';
        if(x.done)break;
      }
      const url=URL.createObjectURL(new Blob(parts,{type:mime}));creatorHistoryUrls.add(url);const video=document.createElement('video');video.preload='metadata';video.controls=true;video.playsInline=true;video.src=url;card.append(video);btn.remove();}catch(e){if(epoch===creatorEpoch){creatorStatus(e.message,true);btn.disabled=false;btn.textContent='Retry preview';}}});}
    $('creatorList').replaceChildren(fragment);
  }
  async function creatorLoadHistory(epoch = creatorEpoch) {
    const cached = creatorHistoryCache?.token === sessionToken && Date.now()-creatorHistoryCache.time < 60000 ? creatorHistoryCache : null;
    const visible = () => epoch === creatorEpoch && creatorMode === 'history' && creatorModal.classList.contains('active');
    if (!visible()) return;
    if(cached){ creatorRenderHistory(cached.videos,epoch); creatorStatus('Saved list · Checking for updates…'); }
    else { $('creatorList').replaceChildren(); creatorStatus('Loading your videos…'); }
    try {
      const r = await creatorFetchHistory(); if(!visible())return;
      if(r.allowed===false){ setHidden('creatorTabs',true); creatorRenderHistory([],epoch); setHidden('creatorHistory',true); creatorStatus(r.message); creatorShowRegistrationState(r); return; }
      if(!cached || JSON.stringify(cached.videos)!==JSON.stringify(r.videos)) creatorRenderHistory(r.videos,epoch);
      creatorStatus(r.videos.length?'Your latest submissions':'No videos submitted yet.');
    } catch(e) { if(visible()){ creatorRenderHistory([],epoch); creatorHistoryCache=null; creatorStatus(e.message,true); } }
  }
  async function creatorEnableCamera(){if(creatorBusy||!creatorAllowed||creatorRecorder?.state==='recording')return;const epoch=creatorEpoch;creatorStopCamera();creatorToast('info','Opening camera','Allow camera access if prompted.',true);const cameraEpoch=creatorCameraEpoch;creatorBlob=null;creatorUpdateSubmit();if(creatorUrl)URL.revokeObjectURL(creatorUrl);creatorUrl='';const v=$('creatorPreview');v.removeAttribute('src');v.hidden=true;try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Camera recording requires HTTPS and a supported browser. Use Upload Video instead.');const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:creatorFacing},width:{ideal:640},height:{ideal:480}},audio:false});if(epoch!==creatorEpoch||cameraEpoch!==creatorCameraEpoch||creatorMode!=='record'){stream.getTracks().forEach(t=>t.stop());return;}creatorStream=stream;v.srcObject=stream;v.controls=false;v.muted=true;v.hidden=false;await v.play();if(epoch!==creatorEpoch||cameraEpoch!==creatorCameraEpoch)return;setHidden('creatorCameraPlaceholder',true);$('creatorStart').disabled=false;creatorStatus('Camera ready. Recording is silent.');creatorToast('success','Camera ready','You can now start recording.');}catch(e){if(epoch===creatorEpoch&&cameraEpoch===creatorCameraEpoch){creatorStopCamera();creatorStatus('Camera unavailable: '+e.message,true);}}}
  $('creatorCamera').addEventListener('click',creatorEnableCamera);
  $('creatorSwitch').addEventListener('click',()=>{if(creatorRecorder?.state==='recording')return;creatorFacing=creatorFacing==='environment'?'user':'environment';creatorEnableCamera();});
  $('creatorStart').addEventListener('click',()=>{if(!creatorStream||creatorRecorder?.state==='recording')return;const epoch=creatorEpoch;try{const mime=['video/webm;codecs=vp8','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));const rec=new MediaRecorder(creatorStream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:500000});creatorRecorder=rec;const chunks=[];const start=Date.now();rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{clearInterval(creatorTimer);if(epoch!==creatorEpoch)return;const blob=new Blob(chunks,{type:rec.mimeType.split(';')[0]});creatorStopCamera();creatorSelectBlob(blob,true);if(creatorBlob)setHidden('creatorCameraPlaceholder',true);};rec.onerror=()=>{creatorStopCamera();creatorStatus('Recording failed. Try again.',true);};rec.start(1000);$('creatorStart').disabled=true;$('creatorStop').disabled=false;creatorTimer=setInterval(()=>{const s=Math.floor((Date.now()-start)/1000);$('creatorTimer').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(s>=120&&rec.state==='recording')rec.stop();},250);creatorModal.classList.add('is-recording');creatorStatus('Recording… maximum 2 minutes.');creatorToast('info','Recording started','Your video is now recording.');}catch(e){creatorStatus(e.message,true);}});
  $('creatorStop').addEventListener('click',()=>{if(creatorRecorder?.state==='recording')creatorRecorder.stop();});
  $('creatorFile').addEventListener('change',e=>{if(e.target.files[0])creatorSelectBlob(e.target.files[0]);});
  $('creatorConsent').addEventListener('change',creatorUpdateSubmit);$('creatorTask').addEventListener('change',creatorUpdateSubmit);
  $('creatorRegister').addEventListener('click',()=>{closeModal(creatorModal);openRegistrationForm();});
  $('creatorRetry').addEventListener('click',()=>creatorOpen(creatorMode||'upload',true));
  $('creatorLater').addEventListener('click',()=>closeModal(creatorModal));
  $('creatorRefresh').addEventListener('click',()=>creatorLoadHistory());
  function creatorEncodeChunk(blob) {
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(String(reader.result).split(',')[1]);
      reader.onerror=()=>reject(Error('Could not read video chunk.'));
      reader.readAsDataURL(blob);
    });
  }
  $('creatorSubmit').addEventListener('click',async()=>{
    if(creatorBusy||!creatorBlob||!creatorAllowed||!$('creatorConsent').checked||!$('creatorTask').value)return;
    creatorBusy=true;creatorUpdateSubmit();
    const epoch=creatorEpoch,token=sessionToken,blob=creatorBlob,requestId=creatorRequestId;
    const progress=$('creatorProgress');progress.hidden=false;progress.value=0;
    const current=()=>epoch===creatorEpoch&&token===sessionToken;
    const begin={operation:'begin',task:$('creatorTask').value,mime:blob.type.split(';')[0],total:blob.size,consent:true,requestId};
    const showProgress=offset=>{progress.value=Math.min(99,Math.floor(offset/blob.size*100));creatorStatus('Uploading video… '+progress.value+'%');};
    creatorStatus('Preparing video upload. Please keep this window open.');
    creatorToast('info','Uploading video','Keep this window open until upload is confirmed.',true);
    try{
      let result=await creatorCall('submitCreatorVideo',begin);
      let stalled=0;
      while(!result.done){
        if(!current())return;
        const offset=Number(result.offset),chunkSize=Math.min(creatorChunkBytes,Number(result.chunkBytes));
        if(!Number.isSafeInteger(offset)||offset<0||offset>=blob.size||!Number.isSafeInteger(chunkSize)||chunkSize<=0)throw Error('Invalid upload response.');
        showProgress(offset);
        const base64=await creatorEncodeChunk(blob.slice(offset,Math.min(blob.size,offset+chunkSize)));
        if(!current())return;
        try{
          result=await creatorCall('submitCreatorVideo',{operation:'chunk',requestId,offset,base64});
        }catch(error){
          if(!current())return;
          // Ask Drive for the accepted byte range instead of resending blindly.
          await new Promise(resolve=>setTimeout(resolve,1500));
          if(!current())return;
          result=await creatorCall('submitCreatorVideo',{operation:'status',requestId});
        }
        if(!result.done&&Number(result.offset)<=offset){
          if(++stalled>=3)throw Error('Upload paused. Press Submit again to resume.');
        }else stalled=0;
      }
      if(!current())return;
      progress.value=100;creatorInvalidateHistory();creatorWarmHistory();creatorBlob=null;
      creatorStatus('Video submitted successfully. ID: '+result.id);
      $('creatorFileInfo').textContent='Pending Review';
      creatorToast('success','Video submitted','Your video has been received and is pending review.');
    }catch(e){
      if(current())creatorStatus('Upload not confirmed. Press Submit again with the same video to resume. '+e.message,true);
    }finally{
      if(current()){creatorBusy=false;creatorUpdateSubmit();progress.hidden=true;}
    }
  });
  document.addEventListener('click',e=>{const btn=e.target.closest('[data-creator]');if(btn){e.preventDefault();creatorOpen(btn.dataset.creator);}});
  window.addEventListener('pagehide',()=>{creatorEpoch++;creatorClear();});

  // =====================================================
  // INITIALIZE WEBSITE
  // =====================================================

  if (loginNameGroup) {

    loginNameGroup.hidden = false;

  }

  if (loginName) {

    loginName.required = true;

  }

  if (loginOtp) {

    loginOtp.required = false;

  }

  if (loginOtpSection) {

    loginOtpSection.hidden = true;

  }

  if (registrationPayBtn) {

    registrationPayBtn.disabled = true;

  }

  if (

    loginForm &&

    loginEmail &&

    loginOtpSection

  ) {

    sessionRestorePromise = restoreLoginSession();

  }

  window.addEventListener('storage', event => {
    if (event.key !== SESSION_KEY && event.key !== null) return;
    if (!storageGet(SESSION_KEY)) { showLoggedOutUser(); resetLoginForm(); }
    else if (storageGet(SESSION_KEY) !== sessionToken) { showLoggedOutUser(); sessionRestorePromise = restoreLoginSession(); }
  });
  window.addEventListener('online', () => {
    if (storageGet(SESSION_KEY) && !restoringSession) sessionRestorePromise = restoreLoginSession();
  });
  console.log('Plus AI website initialized.');

});

// =======================================================
// GLOBAL COMPENSATION RATE UPDATE
// Example: window.setPlusAiRate('₹400');
// =======================================================

window.setPlusAiRate = function(newRate) {

  document.querySelectorAll('.price-val')

    .forEach(element => {

      element.textContent = newRate;

    });

  console.log(

    `Plus AI rate updated to: ${newRate}`

  );

};

// =======================================================
// CONTACT FORM SUCCESS POPUP
// =======================================================

let contactPopupTimer;

function showContactSuccessPopup() {

  const popup = document.getElementById(

    'contactSuccessPopup'

  );

  if (!popup) return;

  clearTimeout(contactPopupTimer);

  popup.hidden = false;

  contactPopupTimer = setTimeout(() => {

    popup.hidden = true;

  }, 3000);

  popup.onclick = event => {

    if (event.target === popup) {

      clearTimeout(contactPopupTimer);

      popup.hidden = true;

    }

  };

}

// =========================================
// CLEAN URL + SMOOTH SECTION NAVIGATION
// =========================================

(() => {
  function cleanURL() {
    if (window.location.hash) {
      history.replaceState(
        history.state,
        '',
        window.location.pathname + window.location.search
      );
    }
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');

    if (!link) return;

    const targetId = link.getAttribute('href').slice(1);

    if (!targetId) return;

    const section = document.getElementById(targetId);

    if (!section) return;

    event.preventDefault();

    section.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });

    cleanURL();
  });

  window.addEventListener('hashchange', cleanURL);

  cleanURL();
})();