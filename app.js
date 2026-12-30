import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getCountFromServer,
  runTransaction,
  serverTimestamp,
  increment
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import { TRANSLATIONS, getSavedLang, saveLang, privacyContentFor, helpContentFor } from './i18n.js';

let currentLang = getSavedLang();
function t(key) {
  return TRANSLATIONS[currentLang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
}
function optLabel(val) {
  return TRANSLATIONS[currentLang]?.options?.[val] || val;
}

const firebaseConfig = await fetch('/firebase-applet-config.json').then((res) => {
  if (!res.ok) throw new Error('Could not load Firebase configuration.');
  return res.json();
});

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
});

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// Validation constants synchronized with firebase-blueprint.json
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBER_EMAIL_KEY = 'clean-buddy-remembered-email';
const LAST_VIEW_PREFIX = 'clean-buddy-last-view-';
const WELCOME_REWARD_PREFIX = 'clean-buddy-welcome-reward-seen-';
const WELCOME_POINTS = 50;
const POINTS_PER_REPORT = 10;
const DISCOUNT_TIERS = [
  { min: 50, percent: 5 },
  { min: 100, percent: 10 },
  { min: 150, percent: 15 },
  { min: 250, percent: 25 }
];
const BLOCKED_EMAIL_DOMAINS = new Set([
  'example.com', 'example.org', 'example.net', 'test.com', 'fake.com',
  'invalid', 'localhost', 'mailinator.com', 'tempmail.com', '10minutemail.com',
  'guerrillamail.com', 'yopmail.com', 'trashmail.com', 'throwawaymail.com',
  'sharklasers.com', 'maildrop.cc'
]);

const bootScreen = document.querySelector('#boot-screen');
const authView = document.querySelector('#auth-view');
const awarenessView = document.querySelector('#awareness-view');
const appView = document.querySelector('#app-view');
const form = document.querySelector('#auth-form');
const notice = document.querySelector('#form-notice');
const nameField = document.querySelector('#name-field');
const nameInput = document.querySelector('#name');
const emailField = document.querySelector('#email-field');
const emailInput = document.querySelector('#email');
const passwordField = document.querySelector('#password-field');
const passwordInput = document.querySelector('#password');
const passwordRules = document.querySelector('#password-rules');
const loginOptions = document.querySelector('#login-options');
const rememberCheckbox = document.querySelector('#remember');
const verifyPanel = document.querySelector('#verify-panel');
const verifyEmailLabel = document.querySelector('#verify-email-label');
const resendBtn = document.querySelector('#resend-verification');
const checkVerifiedBtn = document.querySelector('#check-verified');
const cancelVerificationBtn = document.querySelector('#cancel-verification');
const submitButton = document.querySelector('#submit-button');
const submitLabel = document.querySelector('#submit-label');
const authDivider = document.querySelector('#auth-divider');
const googleBtn = document.querySelector('#google-signin');
const switchAuth = document.querySelector('#switch-auth');
const registerToggle = document.querySelector('#register-toggle');

const dashboard = document.querySelector('#dashboard');
const tabView = document.querySelector('#tab-view');
const tabBack = document.querySelector('#tab-back');
const tabKicker = document.querySelector('#tab-kicker');
const tabTitle = document.querySelector('#tab-title');
const tabCopy = document.querySelector('#tab-copy');
const tabLayout = document.querySelector('#tab-layout');
const tabFields = document.querySelector('#tab-fields');
const tabMessage = document.querySelector('#tab-message');
const tabSubmit = document.querySelector('#tab-submit');
const tabSide = document.querySelector('#tab-side');

const dialog = document.querySelector('#action-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogCopy = document.querySelector('#dialog-copy');
const dialogFields = document.querySelector('#dialog-fields');
const dialogMessage = document.querySelector('#dialog-message');
const dialogSubmit = document.querySelector('#dialog-submit');

const FULL_PAGE_ACTIONS = new Set(['report', 'track', 'pickup', 'hotspots', 'feedback', 'reminder']);

let registerMode = false;
let currentAction = '';
let activeHelpTab = 'auth';
let activeUser = null;
let activeProfile = null;
let activeEnterUid = null;
let activeEnterPromise = null;
let pendingVerificationUser = null;
let latestReportCount = 0;
let latestPickupCount = 0;
let latestPointsTotal = WELCOME_POINTS;
let resendCooldownTimer = null;
let scannerStream = null;
let scannerPhotoUrl = null;
const SCAN_DB_NAME = 'clean-buddy-local-db';
const SCAN_STORE_NAME = 'scan_history';
const SCAN_HISTORY_FALLBACK_KEY = 'clean-buddy-scan-history-v1';
let scanDbPromise = null;

// Upgraded 6-tab UI state
let pendingReportCoords = null;
let pendingReportPhotoData = '';
let pendingPickupPhotoData = '';
let activeProofStream = null;
const photoPreviewMap = new Map();
let feedbackSelectedStars = 5;
let trackReportsCache = [];
let trackEscalationsByReport = new Map();
let trackSearchQuery = '';
let trackStatusFilter = 'All';
let openEscalationReportId = '';
let hotspotsCache = [];
let hotspotSearchQuery = '';
let hotspotSeverityFilter = 'All';
let hotspotMapInstance = null;
let hotspotMarkers = new Map();
let locationPickerMap = null;
const hotspotCoordsCache = new Map();
const failedGeocodeKeys = new Set();

// Restore remembered email (never store password)
try {
  const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
  if (savedEmail) {
    emailInput.value = savedEmail;
    rememberCheckbox.checked = true;
  }
} catch {
  // ignore storage errors
}

function showNotice(message, isError = false) {
  notice.textContent = message;
  notice.classList.toggle('error', isError);
  notice.hidden = false;
}

function clearNotice() {
  notice.hidden = true;
  notice.classList.remove('error');
  document.querySelectorAll('.error').forEach((el) => { el.textContent = ''; });
}

function validateRealEmail(rawEmail) {
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email) || email.length < 5 || email.length > 254) {
    return t('errEmailInvalid');
  }
  const domain = email.split('@')[1] || '';
  const tld = domain.split('.').pop() || '';
  if (BLOCKED_EMAIL_DOMAINS.has(domain) || tld.length < 2) {
    return t('errEmailBlocked');
  }
  return '';
}

function evaluatePassword(password) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password)
  };
}

function isStrongPassword(password) {
  const checks = evaluatePassword(password);
  return checks.length && checks.upper && checks.lower && checks.number && checks.symbol;
}

function updatePasswordChecklist() {
  const checks = evaluatePassword(passwordInput.value);
  passwordRules.querySelectorAll('li[data-rule]').forEach((item) => {
    const ok = Boolean(checks[item.dataset.rule]);
    item.classList.toggle('ok', ok);
  });
}

function generateStrongPassword() {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@$%*&?#';
  const all = upper + lower + digits + symbols;
  const bytes = crypto.getRandomValues(new Uint32Array(18));
  const chars = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length]
  ];
  for (let i = 4; i < 18; i += 1) {
    chars.push(all[bytes[i] % all.length]);
  }
  // Fisher-Yates shuffle with crypto randomness
  const shuffleBytes = crypto.getRandomValues(new Uint32Array(chars.length));
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = shuffleBytes[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

function friendlyError(error) {
  const code = error?.code || '';
  const message = error?.message || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not turned on yet. Enable it in Firebase Console → Authentication → Sign-in method → Email/Password, or use Continue with Google.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account already exists with this email. Try logging in instead.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Email or password is incorrect.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/weak-password') {
    return 'Password is too weak. Include uppercase, lowercase, a number, and a symbol.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was cancelled.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Popup was blocked by your browser. Allow popups for this site and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Check your internet connection and try again.';
  }
  if (message.startsWith('{') && message.includes('operationType')) {
    try {
      const parsed = JSON.parse(message);
      if (/insufficient permissions/i.test(parsed.error)) {
        return 'Access denied. Make sure your email is verified and you have permission for this action.';
      }
      return parsed.error || 'Could not save to the database.';
    } catch {
      return 'Could not complete database request.';
    }
  }
  return message || 'Something went wrong. Please try again.';
}

function safeText(value) {
  const span = document.createElement('span');
  span.textContent = value ?? '';
  return span.innerHTML;
}

function slugifyLocation(location) {
  return String(location || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'nearby';
}

function startResendCooldown(seconds = 30) {
  if (resendCooldownTimer) clearInterval(resendCooldownTimer);
  let remaining = seconds;
  resendBtn.disabled = true;
  resendBtn.textContent = `Resend in ${remaining}s`;
  resendCooldownTimer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(resendCooldownTimer);
      resendCooldownTimer = null;
      resendBtn.disabled = false;
      resendBtn.textContent = t('verifyResendBtn');
    } else {
      resendBtn.textContent = t('verifyResendIn').replace('{s}', String(remaining));
    }
  }, 1000);
}

function setAuthStep(mode) {
  const verifying = mode === 'verify';
  nameField.hidden = verifying || !registerMode;
  emailField.hidden = verifying;
  passwordField.hidden = verifying;
  passwordRules.hidden = verifying || !registerMode;
  loginOptions.hidden = verifying || registerMode;
  submitButton.hidden = verifying;
  authDivider.hidden = verifying;
  googleBtn.hidden = verifying;
  switchAuth.hidden = verifying;
  verifyPanel.hidden = !verifying;

  if (verifying) {
    document.querySelector('#form-kicker').textContent = t('kickerVerify');
    document.querySelector('#auth-title').innerHTML = t('titleVerifyHtml');
    document.querySelector('#auth-subtitle').textContent = t('subVerify');
  } else {
    document.querySelector('#form-kicker').textContent = registerMode ? t('kickerRegister') : t('kickerLogin');
    document.querySelector('#auth-title').innerHTML = registerMode ? t('titleRegisterHtml') : t('titleLoginHtml');
    document.querySelector('#auth-subtitle').textContent = registerMode ? t('subRegister') : t('subLogin');
    submitLabel.textContent = registerMode ? t('submitRegister') : t('submitLogin');
    registerToggle.textContent = registerMode ? t('loginBtn') : t('registerBtn');
    switchAuth.firstChild.textContent = registerMode ? t('hasAccount') : t('noAccount');
    passwordInput.autocomplete = registerMode ? 'new-password' : 'current-password';
    passwordInput.placeholder = registerMode ? t('passwordPlaceholderRegister') : t('passwordPlaceholderLogin');
    if (registerMode) updatePasswordChecklist();
  }
}

function showVerificationScreen(user, noticeMessage) {
  pendingVerificationUser = user;
  verifyEmailLabel.textContent = user.email || '';
  setAuthStep('verify');
  if (bootScreen) bootScreen.hidden = true;
  authView.hidden = false;
  awarenessView.hidden = true;
  appView.hidden = true;
  if (noticeMessage) showNotice(noticeMessage);
}

async function ensureUserProfile(user, preferredName = '') {
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  const displayName = (preferredName || user.displayName || user.email?.split('@')[0] || 'Friend')
    .trim()
    .slice(0, 80) || 'Friend';
  const email = (user.email || '').trim().toLowerCase();

  let snapshot;
  try {
    snapshot = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
  if (snapshot.exists()) {
    return snapshot.data();
  }

  const profileData = {
    uid: user.uid,
    name: displayName,
    email,
    role: 'member',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  try {
    await runTransaction(db, async (tx) => {
      const latest = await tx.get(userRef);
      if (latest.exists()) return;
      tx.set(userRef, profileData);
    });
    const saved = await getDoc(userRef);
    return saved.exists() ? saved.data() : { ...profileData, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

async function enterAwareness(user, preferredName = '') {
  if (!user) return;
  if (activeEnterUid === user.uid && activeEnterPromise) {
    return activeEnterPromise;
  }
  activeEnterUid = user.uid;
  activeUser = user;
  pendingVerificationUser = null;

  activeEnterPromise = (async () => {
    let profile = null;
    try {
      profile = await ensureUserProfile(user, preferredName);
    } catch (error) {
      showNotice(friendlyError(error), true);
    }
    if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
    activeProfile = profile;

    const rawName = (profile?.name || user.displayName || user.email?.split('@')[0] || 'friend').trim();
    const firstName = rawName.split(/\s+/)[0] || 'friend';
    document.querySelector('#user-name').textContent = firstName;
    document.querySelector('#user-avatar').textContent = firstName[0].toUpperCase();
    document.querySelector('#action-count').textContent = t('actionCount6');

    clearNotice();
    if (bootScreen) bootScreen.hidden = true;
    let savedView = '';
    try {
      savedView = localStorage.getItem(`${LAST_VIEW_PREFIX}${user.uid}`) || '';
    } catch {
      savedView = '';
    }
    const wantDashboard = window.location.hash === '#dashboard' || savedView === 'dashboard';
    if (wantDashboard) {
      authView.hidden = true;
      awarenessView.hidden = true;
      appView.hidden = false;
      if (window.location.hash !== '#dashboard') history.replaceState(null, '', '#dashboard');
      await refreshDashboard();
      maybeShowWelcomePointsToast(user.uid);
    } else {
      authView.hidden = true;
      awarenessView.hidden = false;
      appView.hidden = true;
      if (window.location.hash !== '#awareness') history.replaceState(null, '', '#awareness');
    }
  })().finally(() => {
    if (activeEnterUid === user.uid) {
      activeEnterPromise = null;
    }
  });

  return activeEnterPromise;
}

function updateMobileNavActive(section = 'home') {
  document.querySelectorAll('.mobile-nav button[data-section]').forEach((btn) => {
    btn.classList.toggle('active', Boolean(section) && btn.dataset.section === section);
  });
}

function closeTabView({ clearAction = true } = {}) {
  stopPhotoProofStream();
  destroyLocationPickerMap();
  destroyHotspotsMap();
  pendingReportPhotoData = '';
  pendingPickupPhotoData = '';
  if (tabView) tabView.hidden = true;
  if (dashboard) dashboard.hidden = false;
  if (tabFields) tabFields.innerHTML = '';
  if (tabSide) {
    tabSide.innerHTML = '';
    tabSide.hidden = true;
  }
  if (tabLayout) tabLayout.classList.remove('has-side');
  if (tabMessage) {
    tabMessage.hidden = true;
    tabMessage.classList.remove('error');
  }
  if (clearAction && (FULL_PAGE_ACTIONS.has(currentAction) || currentAction === 'done')) {
    currentAction = '';
  }
  updateMobileNavActive('home');
}

async function showDashboard() {
  if (bootScreen) bootScreen.hidden = true;
  authView.hidden = true;
  awarenessView.hidden = true;
  appView.hidden = false;
  closeTabView();
  if (auth.currentUser?.uid) {
    try { localStorage.setItem(`${LAST_VIEW_PREFIX}${auth.currentUser.uid}`, 'dashboard'); } catch { /* ignore */ }
  }
  if (window.location.hash !== '#dashboard') history.replaceState(null, '', '#dashboard');
  await refreshDashboard();
  if (auth.currentUser?.uid) maybeShowWelcomePointsToast(auth.currentUser.uid);
}

function resetToAuthView() {
  closeTabView();
  const prevUid = activeUser?.uid || activeEnterUid;
  if (prevUid) {
    try { localStorage.removeItem(`${LAST_VIEW_PREFIX}${prevUid}`); } catch { /* ignore */ }
  }
  if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
  activeUser = null;
  activeProfile = null;
  activeEnterUid = null;
  activeEnterPromise = null;
  pendingVerificationUser = null;
  latestReportCount = 0;
  latestPickupCount = 0;
  latestPointsTotal = WELCOME_POINTS;
  const toast = document.querySelector('#points-toast');
  if (toast) toast.hidden = true;
  if (bootScreen) bootScreen.hidden = true;
  appView.hidden = true;
  awarenessView.hidden = true;
  authView.hidden = false;
  passwordInput.value = '';
  if (registerMode) {
    registerMode = false;
  }
  try {
    const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
    if (savedEmail) {
      emailInput.value = savedEmail;
      rememberCheckbox.checked = true;
    } else {
      rememberCheckbox.checked = false;
    }
  } catch {
    // ignore storage errors
  }
  setAuthStep('form');
}

// ---- Auth UI handlers ----
document.querySelector('#toggle-password').addEventListener('click', (event) => {
  const visible = passwordInput.type === 'password';
  passwordInput.type = visible ? 'text' : 'password';
  event.currentTarget.setAttribute('aria-label', visible ? t('hidePassword') : t('showPassword'));
});

document.querySelector('#generate-password').addEventListener('click', () => {
  passwordInput.value = generateStrongPassword();
  passwordInput.type = 'text';
  updatePasswordChecklist();
  passwordInput.focus();
  showNotice(t('noticeStrongReady'));
});

passwordInput.addEventListener('input', () => {
  if (registerMode) updatePasswordChecklist();
});

registerToggle.addEventListener('click', () => {
  registerMode = !registerMode;
  clearNotice();
  setAuthStep('form');
});

document.querySelector('#forgot-password').addEventListener('click', async () => {
  const email = emailInput.value.trim().toLowerCase();
  const emailError = validateRealEmail(email);
  if (emailError) {
    document.querySelector('#email-error').textContent = emailError;
    emailInput.focus();
    return;
  }
  clearNotice();
  try {
    await sendPasswordResetEmail(auth, email);
    showNotice(t('noticeResetSent'));
  } catch (error) {
    showNotice(friendlyError(error), true);
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearNotice();

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  if (registerMode) {
    if (name.length < 1 || name.length > 80) {
      document.querySelector('#name-error').textContent = t('errName');
      nameInput.focus();
      return;
    }
  }

  const emailError = validateRealEmail(email);
  if (emailError) {
    document.querySelector('#email-error').textContent = emailError;
    emailInput.focus();
    return;
  }

  if (registerMode && !isStrongPassword(password)) {
    document.querySelector('#password-error').textContent = t('errPasswordWeak');
    passwordInput.focus();
    return;
  }
  if (!registerMode && password.length === 0) {
    document.querySelector('#password-error').textContent = t('errPasswordEmpty');
    passwordInput.focus();
    return;
  }

  submitButton.disabled = true;
  googleBtn.disabled = true;
  try {
    if (registerMode) {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name.slice(0, 80) });
      await sendEmailVerification(cred.user);
      showVerificationScreen(cred.user, t('noticeVerifySent'));
      startResendCooldown(30);
      return;
    }

    const remember = rememberCheckbox.checked;
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);

    const cred = await signInWithEmailAndPassword(auth, email, password);
    try {
      if (remember) localStorage.setItem(REMEMBER_EMAIL_KEY, email);
      else localStorage.removeItem(REMEMBER_EMAIL_KEY);
    } catch {
      // ignore storage errors
    }
    if (!cred.user.emailVerified) {
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // rate-limited or recently sent
      }
      showVerificationScreen(cred.user, t('noticeNotVerifiedYet'));
      startResendCooldown(30);
      return;
    }

    await enterAwareness(cred.user);
  } catch (error) {
    showNotice(friendlyError(error), true);
  } finally {
    submitButton.disabled = false;
    googleBtn.disabled = false;
  }
});

googleBtn.addEventListener('click', async () => {
  clearNotice();
  googleBtn.disabled = true;
  submitButton.disabled = true;
  try {
    const remember = rememberCheckbox.checked;
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
    const result = await signInWithPopup(auth, googleProvider);
    if (!result.user.emailVerified) {
      showVerificationScreen(result.user, 'Please verify your email address before continuing.');
      return;
    }
    try {
      if (remember && result.user.email) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, result.user.email.trim().toLowerCase());
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // ignore storage errors
    }
    await enterAwareness(result.user);
  } catch (error) {
    showNotice(friendlyError(error), true);
  } finally {
    googleBtn.disabled = false;
    submitButton.disabled = false;
  }
});

checkVerifiedBtn.addEventListener('click', async () => {
  const target = auth.currentUser || pendingVerificationUser;
  if (!target) {
    showNotice('Please sign in again to verify your email.', true);
    setAuthStep('form');
    return;
  }
  clearNotice();
  checkVerifiedBtn.disabled = true;
  try {
    await target.reload();
    await target.getIdToken(true);
    if (!target.emailVerified) {
      showNotice(t('noticeStillUnverified'), true);
      return;
    }
    await enterAwareness(target);
  } catch (error) {
    showNotice(friendlyError(error), true);
  } finally {
    checkVerifiedBtn.disabled = false;
  }
});

resendBtn.addEventListener('click', async () => {
  const target = auth.currentUser || pendingVerificationUser;
  if (!target) return;
  clearNotice();
  try {
    await sendEmailVerification(target);
    showNotice(t('noticeResent'));
    startResendCooldown(30);
  } catch (error) {
    showNotice(friendlyError(error), true);
  }
});

cancelVerificationBtn.addEventListener('click', async () => {
  if (resendCooldownTimer) {
    clearInterval(resendCooldownTimer);
    resendCooldownTimer = null;
  }
  resendBtn.disabled = false;
  resendBtn.textContent = t('verifyResendBtn');
  await signOut(auth).catch(() => {});
  clearNotice();
  resetToAuthView();
});

// ---- Dialog & Full-page tab helpers ----
function setDialog({ title, copy, fields = '', action, button = 'Continue' }) {
  currentAction = action;
  dialog.classList.toggle('scan-dialog', action === 'scan');
  dialog.classList.toggle('privacy-dialog', action === 'privacy');
  dialog.classList.toggle('help-dialog', action === 'help');
  dialog.classList.remove('wide-dialog');
  dialogTitle.textContent = title;
  dialogCopy.textContent = copy;
  dialogFields.innerHTML = fields;
  dialogMessage.hidden = true;
  dialogMessage.classList.remove('error');
  dialogSubmit.innerHTML = `${safeText(button)} <span>↗</span>`;
  dialogSubmit.disabled = false;
  dialog.showModal();
}

function setTabView({ title, copy, fields = '', side = '', action, button = 'Continue', hideSubmit = false }) {
  if (dialog.open) dialog.close();
  currentAction = action;
  if (tabBack) tabBack.textContent = t('backToDashboard');
  if (tabKicker) tabKicker.textContent = t('quickActionsEyebrow');
  tabTitle.textContent = title;
  tabCopy.textContent = copy;
  tabFields.innerHTML = fields;
  if (side) {
    tabSide.innerHTML = side;
    tabSide.hidden = false;
    tabLayout.classList.add('has-side');
  } else {
    tabSide.innerHTML = '';
    tabSide.hidden = true;
    tabLayout.classList.remove('has-side');
  }
  tabMessage.hidden = true;
  tabMessage.classList.remove('error');
  if (hideSubmit) {
    tabSubmit.hidden = true;
  } else {
    tabSubmit.hidden = false;
    tabSubmit.disabled = false;
    tabSubmit.innerHTML = `${safeText(button)} <span>↗</span>`;
  }
  dashboard.hidden = true;
  tabView.hidden = false;
  updateMobileNavActive(action === 'report' || action === 'pickup' ? action : '');
  window.scrollTo(0, 0);
}

function inputField(label, id, placeholder, type = 'text', maxLength = '') {
  const maxAttr = maxLength ? ` maxlength="${maxLength}"` : '';
  return `<div class="dialog-field"><label for="${id}">${safeText(label)}</label><input class="dialog-input" id="${id}" type="${type}" placeholder="${safeText(placeholder)}"${maxAttr}></div>`;
}

function areaField(label, id, placeholder, maxLength = '') {
  const maxAttr = maxLength ? ` maxlength="${maxLength}"` : '';
  return `<div class="dialog-field"><label for="${id}">${safeText(label)}</label><textarea class="dialog-textarea" id="${id}" placeholder="${safeText(placeholder)}"${maxAttr}></textarea></div>`;
}

function selectField(label, id, options) {
  if (Array.isArray(id)) {
    options = id;
    id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
  return `<div class="dialog-field"><label for="${id}">${safeText(label)}</label><select class="dialog-select" id="${id}">${options.map((o) => `<option value="${safeText(o)}">${safeText(optLabel(o))}</option>`).join('')}</select></div>`;
}

function scannerFields() {
  const items = [
    'Food scraps & leftovers',
    'Fruit or vegetable peels',
    'Garden leaves & flowers',
    'Plastic bottle (clean)',
    'Paper or cardboard (clean & dry)',
    'Metal or aluminum can',
    'Glass bottle or jar',
    'Chip packet or foil wrapper',
    'Greasy / soiled paper or pizza box',
    'Styrofoam / thermocol',
    'Broken ceramic or pottery',
    'Used tissue or sanitary pad',
    'Diaper',
    'Used face mask or bandage',
    'Expired medicine',
    'Battery',
    'Electronic device / charger / cable',
    'Chemical, paint, or aerosol can',
    'Light bulb / CFL / tube light',
    'Other'
  ];
  const legend = ['green', 'blue', 'black', 'yellow', 'red']
    .map((color) => {
      const key = `binLegend${color[0].toUpperCase()}${color.slice(1)}`;
      return `<span class="bin-chip"><span class="bin-dot ${color}" aria-hidden="true"></span>${safeText(t(key))}</span>`;
    })
    .join('');
  return `<div class="scanner-workspace"><div class="bin-legend" aria-label="Bin color guide">${legend}</div><div class="scanner-frame"><div class="scanner-placeholder" id="scan-placeholder"><span aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5a2 2 0 0 1 2-2h2"/><path d="M16 3h2a2 2 0 0 1 2 2v2"/><path d="M20 17v2a2 2 0 0 1-2 2h-2"/><path d="M8 21H6a2 2 0 0 1-2-2v-2"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span><strong>${safeText(t('scanPlaceholderTitle'))}</strong><small>${safeText(t('scanPlaceholderSub'))}</small></div><video id="scan-video" autoplay playsinline muted hidden aria-label="Live camera preview"></video><img id="scan-photo" alt="Selected waste item" hidden><canvas id="scan-canvas" hidden></canvas></div><div class="scanner-controls"><button class="scanner-secondary" id="scan-camera" type="button">${safeText(t('scanOpenCamera'))}</button><label class="scanner-secondary upload-control" for="scan-upload">${safeText(t('scanChoosePhoto'))}<input id="scan-upload" type="file" accept="image/*" capture="environment"></label><button class="scanner-primary" id="scan-ai" type="button" disabled>${safeText(t('scanIdentify'))}</button></div><p class="scanner-status" id="scan-status" role="status" aria-live="polite">${safeText(t('scanStatusDefault'))}</p><div class="scanner-result" id="scan-result" role="status" aria-live="polite" hidden></div><details class="scanner-manual"><summary>${safeText(t('scanManualSummary'))}</summary>${selectField(t('scanItemType'), 'scan-item', items)}<button class="scanner-secondary manual-check" id="scan-manual" type="button">${safeText(t('scanShowBin'))}</button></details><section class="scanner-history" aria-labelledby="scan-history-title"><h3 id="scan-history-title">${safeText(t('scanHistoryTitle'))} <small>${safeText(t('scanHistorySub'))}</small></h3><div id="scan-history-list" aria-live="polite"><p class="scan-history-empty">${safeText(t('scanHistoryLoading'))}</p></div></section></div>`;
}

function privacyContent() {
  return privacyContentFor(currentLang);
}

function bindLangButtons(root = document) {
  root.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.setLang === currentLang);
    if (!btn.dataset.langBound) {
      btn.dataset.langBound = '1';
      btn.addEventListener('click', () => applyLanguage(btn.dataset.setLang));
    }
  });
}

function applyLanguage(lang) {
  currentLang = lang === 'hi' ? 'hi' : 'en';
  saveLang(currentLang);
  document.documentElement.lang = currentLang;
  document.title = t('pageTitle');

  // Auth view static copy
  const setText = (sel, text) => { const el = document.querySelector(sel); if (el) el.textContent = text; };
  const setHtml = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };

  setText('.auth-top .slogan', t('slogan'));
  setText('.auth-top .help', t('needHelp'));
  const helpBtn = document.querySelector('#help-button');
  if (helpBtn) {
    helpBtn.setAttribute('aria-label', t('helpTutorial'));
    helpBtn.setAttribute('title', t('helpTutorial'));
  }
  setText('.hero .eyebrow', t('heroEyebrow'));
  setHtml('.hero h1', t('heroTitleHtml'));
  setText('.hero > p', t('heroCopy'));
  setText('.hero-foot', t('heroFoot'));

  setText('label[for="name"]', t('nameLabel'));
  nameInput.placeholder = t('namePlaceholder');
  setText('label[for="email"]', t('emailLabel'));
  emailInput.placeholder = t('emailPlaceholder');
  setText('label[for="password"]', t('passwordLabel'));
  setText('#generate-password', t('generatePassword'));
  setText('[data-rule="length"]', t('ruleLength'));
  setText('[data-rule="upper"]', t('ruleUpper'));
  setText('[data-rule="lower"]', t('ruleLower'));
  setText('[data-rule="number"]', t('ruleNumber'));
  setText('[data-rule="symbol"]', t('ruleSymbol'));
  const rememberLabel = document.querySelector('.remember');
  if (rememberLabel && rememberLabel.lastChild) rememberLabel.lastChild.textContent = ` ${t('rememberMe')}`;
  setText('#forgot-password', t('forgotPassword'));

  const currentVerifyEmail = verifyEmailLabel?.textContent || '';
  setText('#verify-panel h3', t('verifyTitle'));
  const verifyP = document.querySelector('#verify-panel p');
  if (verifyP) {
    verifyP.innerHTML = t('verifyBodyHtml');
    const lbl = document.querySelector('#verify-email-label');
    if (lbl) lbl.textContent = currentVerifyEmail;
  }
  const checkBtnSpan = checkVerifiedBtn?.querySelector('span');
  if (checkBtnSpan) checkBtnSpan.textContent = t('verifyCheckBtn');
  if (!resendCooldownTimer) resendBtn.textContent = t('verifyResendBtn');
  cancelVerificationBtn.textContent = t('verifyCancelBtn');
  setText('#auth-divider span', t('orDivider'));
  const googleSpan = googleBtn?.querySelectorAll('span')[1];
  if (googleSpan) googleSpan.textContent = t('googleBtn');
  const finePrint = document.querySelector('.fine-print');
  if (finePrint && finePrint.firstChild) finePrint.firstChild.textContent = t('finePrintLead');
  const authFooterSpans = document.querySelectorAll('.auth-footer span');
  if (authFooterSpans[0]) authFooterSpans[0].textContent = t('copyright');
  if (authFooterSpans[1]) authFooterSpans[1].textContent = t('footerCenter');

  // Re-apply active auth step strings
  const verifyingNow = !verifyPanel.hidden;
  setAuthStep(verifyingNow ? 'verify' : 'form');

  // Awareness view
  setText('.awareness-header-label', t('awHeaderLabel'));
  setText('.skip-label', t('awSkip'));
  setText('.awareness-hero-copy .eyebrow', t('awHeroEyebrow'));
  setHtml('.awareness-hero h1', t('awHeroTitleHtml'));
  setText('.awareness-hero-copy > p', t('awHeroCopy'));
  const chips = document.querySelectorAll('.habit-chips .chip-link span');
  if (chips.length === 4) {
    chips[0].textContent = t('chipReduce');
    chips[1].textContent = t('chipReuse');
    chips[2].textContent = t('chipRecycle');
    chips[3].textContent = t('chipCompost');
  }
  setText('#awareness-tap-hint', t('awTapHint'));
  setText('.start-card .aw-read-tag', t('awReadGuide'));
  document.querySelectorAll('.benefit-item .aw-inline-read').forEach((el) => { el.textContent = t('awReadArticle'); });
  document.querySelectorAll('.tip-item .aw-inline-read').forEach((el) => { el.textContent = t('awReadGuide'); });
  const extraLinks = document.querySelectorAll('.extra-guide-links a');
  if (extraLinks.length === 3) {
    extraLinks[0].textContent = t('awExtraEwaste');
    extraLinks[1].textContent = t('awExtraBattery');
    extraLinks[2].textContent = t('awExtraMedical');
  }
  setText('.start-card .eyebrow', t('startEyebrow'));
  setText('.start-card h2', t('startTitle'));
  setText('.start-card p', t('startCopy'));
  setText('.sorting-section .eyebrow', t('sortEyebrow'));
  setText('#sorting-title', t('sortTitle'));
  setText('.awareness-section-heading > p', t('sortSub'));
  const updateSortCard = (sel, label, title, items, action) => {
    const card = document.querySelector(sel);
    if (!card) return;
    const lbl = card.querySelector('.bin-label'); if (lbl) lbl.textContent = label;
    const h3 = card.querySelector('h3'); if (h3) h3.textContent = title;
    const lis = card.querySelectorAll('li');
    items.forEach((txt, i) => { if (lis[i]) lis[i].textContent = txt; });
    const act = card.querySelector('.bin-action'); if (act) act.textContent = action;
  };
  updateSortCard('.wet-card', t('wetLabel'), t('wetTitle'), TRANSLATIONS[currentLang].wetItems, t('wetAction'));
  updateSortCard('.dry-card', t('dryLabel'), t('dryTitle'), TRANSLATIONS[currentLang].dryItems, t('dryAction'));
  updateSortCard('.hazard-card', t('hazardLabel'), t('hazardTitle'), TRANSLATIONS[currentLang].hazardItems, t('hazardAction'));
  setText('.local-guidance', t('localGuidance'));

  setText('.why-card .eyebrow', t('whyEyebrow'));
  setText('#why-title', t('whyTitle'));
  document.querySelectorAll('.benefit-item').forEach((item, i) => {
    const data = TRANSLATIONS[currentLang].benefits[i];
    if (!data) return;
    const h3 = item.querySelector('h3'); if (h3) h3.textContent = data.title;
    const p = item.querySelector('p'); if (p) p.textContent = data.desc;
  });
  setText('.tips-card .eyebrow', t('tipsEyebrow'));
  setText('#tips-title', t('tipsTitle'));
  document.querySelectorAll('.tip-item').forEach((item, i) => {
    const data = TRANSLATIONS[currentLang].tips[i];
    if (!data) return;
    const h3 = item.querySelector('h3'); if (h3) h3.textContent = data.title;
    const p = item.querySelector('p'); if (p) p.textContent = data.desc;
  });
  setText('.facts-heading .eyebrow', t('factsEyebrow'));
  setText('#facts-title', t('factsTitle'));
  document.querySelectorAll('.facts-list li .fact-link span').forEach((span, i) => {
    const txt = TRANSLATIONS[currentLang].facts[i];
    if (txt) span.textContent = txt;
  });
  const awFooterP = document.querySelector('.awareness-footer p');
  if (awFooterP && awFooterP.firstChild) awFooterP.firstChild.textContent = t('awFooterText');
  const continueBtnSpan = document.querySelector('.continue-button span');
  if (continueBtnSpan) continueBtnSpan.textContent = t('awContinue');

  // Dashboard
  setText('.header-slogan', t('sloganFull'));
  setText('.points-pill small', t('pointsLabel'));
  const pointsPillBtn = document.querySelector('#points-pill');
  if (pointsPillBtn) pointsPillBtn.setAttribute('title', t('rewardsPillTitle'));
  syncPointsToastText();
  const scanBtnSpan = document.querySelector('#scan-button span');
  if (scanBtnSpan) scanBtnSpan.textContent = t('scanBtn');
  setText('.welcome-row .eyebrow', t('welcomeEyebrow'));
  const welcomeH1 = document.querySelector('.welcome-row h1');
  if (welcomeH1 && welcomeH1.firstChild) welcomeH1.firstChild.textContent = `${t('welcomePrefix')} `;
  setText('.welcome-row p', t('welcomeSub'));
  setText('.date-card > span', t('impactLabel'));
  const impactStrong = document.querySelector('.date-card strong');
  if (impactStrong && impactStrong.lastChild) impactStrong.lastChild.textContent = ` ${t('actionsWord')}`;
  setText('.date-card small', t('impactSub'));
  setText('.section-heading .eyebrow', t('quickActionsEyebrow'));
  setText('.section-heading h2', t('quickActionsTitle'));
  setText('#action-count', t('actionCount6'));

  const cardMap = [
    ['[data-section="report"]', 'cardReportTitle', 'cardReportDesc', 'cardReportLink'],
    ['[data-section="track"]', 'cardTrackTitle', 'cardTrackDesc', 'cardTrackLink'],
    ['[data-section="pickup"]', 'cardPickupTitle', 'cardPickupDesc', 'cardPickupLink'],
    ['[data-section="hotspots"]', 'cardHotspotsTitle', 'cardHotspotsDesc', 'cardHotspotsLink'],
    ['[data-section="feedback"]', 'cardFeedbackTitle', 'cardFeedbackDesc', 'cardFeedbackLink'],
    ['[data-section="reminder"]', 'cardReminderTitle', 'cardReminderDesc', 'cardReminderLink']
  ];
  cardMap.forEach(([sel, tk, dk, lk]) => {
    const card = document.querySelector(`.dashboard-grid ${sel}`);
    if (!card) return;
    const s = card.querySelector('strong'); if (s) s.textContent = t(tk);
    const sm = card.querySelector('small'); if (sm) sm.textContent = t(dk);
    const lnk = card.querySelector('.card-link'); if (lnk) lnk.textContent = t(lk);
  });

  setText('.bottom-banner strong', t('bannerTitle'));
  setText('.bottom-banner p', t('bannerDesc'));
  document.querySelectorAll('[data-open-privacy]').forEach((btn) => { btn.textContent = t('privacyPolicy'); });
  document.querySelectorAll('[data-open-help]:not(.help-btn):not(.help-icon-button)').forEach((btn) => { btn.textContent = t('helpTutorial'); });
  setText('.dashboard-footer span', t('copyright'));
  setText('.dashboard-footer a', t('contact'));

  const navBtns = document.querySelectorAll('.mobile-nav button span');
  if (navBtns.length === 4) {
    navBtns[0].textContent = t('navHome');
    navBtns[1].textContent = t('navReport');
    navBtns[2].textContent = t('navPickup');
    navBtns[3].textContent = t('navSettings');
  }

  if (tabBack) tabBack.textContent = t('backToDashboard');
  if (tabKicker) tabKicker.textContent = t('quickActionsEyebrow');

  bindLangButtons(document);

  // Re-render open full-page tab or dialog in the new language
  if (!tabView.hidden && currentAction && FULL_PAGE_ACTIONS.has(currentAction)) {
    openAction(currentAction);
  } else if (dialog.open && currentAction && currentAction !== 'done' && currentAction !== 'scan' && !FULL_PAGE_ACTIONS.has(currentAction)) {
    openAction(currentAction);
  }
}

function todayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function locationWithGpsField(label, id, placeholder, prefix) {
  return `<div class="dialog-field"><label for="${id}">${safeText(label)}</label><div class="location-input-row"><input class="dialog-input" id="${id}" type="text" placeholder="${safeText(placeholder)}" maxlength="180"><div class="location-actions"><button class="gps-btn" id="${prefix}-gps-btn" type="button">◎ ${safeText(t('useGpsBtn'))}</button><button class="gps-btn" id="${prefix}-map-btn" type="button" aria-expanded="false">📍 ${safeText(t('pickOnMapBtn'))}</button></div></div><p class="gps-status" id="${prefix}-gps-status" role="status" aria-live="polite" hidden></p><div class="loc-picker-wrap" id="${prefix}-picker-wrap" hidden><div class="loc-picker-map" id="${prefix}-picker-map" aria-label="${safeText(t('pickOnMapBtn'))}"></div><p class="loc-picker-hint">${safeText(t('mapPickerHint'))}</p></div></div>`;
}

function starsToRating(stars) {
  if (stars >= 4) return 'Great';
  if (stars === 3) return 'Good';
  return 'Could be better';
}

function statusPillClass(status) {
  return String(status || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function severityForCount(count) {
  if (count >= 5) return 'high';
  if (count >= 2) return 'medium';
  return 'low';
}

function severityLabel(level) {
  if (level === 'high') return t('hotspotBadgeHigh');
  if (level === 'medium') return t('hotspotBadgeMedium');
  return t('hotspotBadgeLow');
}

async function fetchGeocode({ lat, lng, address }) {
  const key = address ? `a:${address.trim().toLowerCase()}` : `r:${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`;
  if (hotspotCoordsCache.has(key)) return hotspotCoordsCache.get(key);
  if (failedGeocodeKeys.has(key)) return null;

  const params = new URLSearchParams();
  if (address) {
    params.set('address', address.trim());
  } else {
    params.set('lat', String(lat));
    params.set('lng', String(lng));
  }
  try {
    const res = await fetch(`/api/geocode?${params.toString()}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !Number.isFinite(Number(data.lat)) || !Number.isFinite(Number(data.lng))) {
      failedGeocodeKeys.add(key);
      return null;
    }
    const result = {
      formattedAddress: String(data.formattedAddress || '').slice(0, 180),
      lat: Number(data.lat),
      lng: Number(data.lng)
    };
    hotspotCoordsCache.set(key, result);
    return result;
  } catch {
    failedGeocodeKeys.add(key);
    return null;
  }
}

async function fetchApproxLocation() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch('/api/approx-location', { signal: controller.signal });
    const data = await res.json().catch(() => ({}));
    const lat = Number(data?.lat);
    const lng = Number(data?.lng);
    if (!res.ok || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return {
      lat,
      lng,
      label: String(data?.label || '').trim().slice(0, 120)
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function getBrowserPosition(options) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({ code: 0 });
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

async function tryBrowserGps() {
  try {
    return await getBrowserPosition({
      enableHighAccuracy: true,
      timeout: 6000,
      maximumAge: 60000
    });
  } catch (err) {
    // Code 2 (POSITION_UNAVAILABLE) or 3 (TIMEOUT): retry once with low-accuracy network positioning
    if (err && (err.code === 2 || err.code === 3)) {
      return getBrowserPosition({
        enableHighAccuracy: false,
        timeout: 7000,
        maximumAge: 300000
      });
    }
    throw err;
  }
}

function destroyLocationPickerMap() {
  if (locationPickerMap) {
    try { locationPickerMap.remove(); } catch { /* ignore */ }
    locationPickerMap = null;
  }
}

function bindGpsButton({ prefix, inputId, onCoords }) {
  const gpsBtn = document.querySelector(`#${prefix}-gps-btn`);
  const mapBtn = document.querySelector(`#${prefix}-map-btn`);
  const input = document.querySelector(`#${inputId}`);
  const statusEl = document.querySelector(`#${prefix}-gps-status`);
  const pickerWrap = document.querySelector(`#${prefix}-picker-wrap`);
  const pickerMapEl = document.querySelector(`#${prefix}-picker-map`);
  if (!gpsBtn || !mapBtn || !input || !statusEl || !pickerWrap || !pickerMapEl) return null;

  let pickerMarker = null;
  let currentSelectedCoords = null;
  let selectionSeq = 0;

  function placeOrMoveMarker(lat, lng) {
    if (!locationPickerMap || !window.L) return;
    if (!pickerMarker) {
      pickerMarker = window.L.marker([lat, lng], { draggable: true }).addTo(locationPickerMap);
      pickerMarker.on('dragend', () => {
        const pos = pickerMarker?.getLatLng();
        if (pos) selectSpot(pos.lat, pos.lng, 'gpsPinSelected');
      });
    } else {
      pickerMarker.setLatLng([lat, lng]);
    }
  }

  async function selectSpot(rawLat, rawLng, statusKey = 'gpsPinSelected', { centerMap = false } = {}) {
    const lat = Number(Number(rawLat).toFixed(6));
    const lng = Number(Number(rawLng).toFixed(6));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    currentSelectedCoords = { lat, lng };
    if (onCoords) onCoords({ lat, lng });

    if (locationPickerMap) {
      placeOrMoveMarker(lat, lng);
      if (centerMap) locationPickerMap.setView([lat, lng], 16);
    }

    const coordSummary = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    statusEl.hidden = false;
    statusEl.classList.remove('error');
    statusEl.classList.add('info');
    statusEl.textContent = `✓ ${t(statusKey)} (${coordSummary})`;

    const seq = ++selectionSeq;
    const geo = await fetchGeocode({ lat, lng });
    if (seq !== selectionSeq || !document.body.contains(input)) return;

    if (geo?.formattedAddress) {
      input.value = geo.formattedAddress;
      statusEl.textContent = `✓ ${t(statusKey)} (${coordSummary})`;
    } else {
      if (!input.value.trim()) input.value = coordSummary;
      if (statusKey === 'gpsFound') {
        statusEl.textContent = `✓ ${t('gpsCoordsOnly')} (${coordSummary})`;
      }
    }
  }

  async function openPickerAt(lat, lng, zoom = 14, { dropPin = false } = {}) {
    pickerWrap.hidden = false;
    mapBtn.classList.add('active');
    mapBtn.setAttribute('aria-expanded', 'true');
    mapBtn.textContent = `✕ ${t('hideMapBtn')}`;

    const L = await waitForLeaflet();
    if (!document.body.contains(pickerMapEl) || pickerWrap.hidden) return;

    if (!locationPickerMap) {
      destroyLocationPickerMap();
      pickerMarker = null;
      locationPickerMap = L.map(pickerMapEl, { zoomControl: true }).setView([lat, lng], zoom);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(locationPickerMap);
      locationPickerMap.on('click', (ev) => {
        selectSpot(ev.latlng.lat, ev.latlng.lng, 'gpsPinSelected');
      });
      setTimeout(() => { locationPickerMap?.invalidateSize(); }, 160);
    } else {
      locationPickerMap.setView([lat, lng], zoom);
      setTimeout(() => { locationPickerMap?.invalidateSize(); }, 80);
    }

    if (currentSelectedCoords) {
      placeOrMoveMarker(currentSelectedCoords.lat, currentSelectedCoords.lng);
    } else if (dropPin) {
      placeOrMoveMarker(lat, lng);
    }
  }

  function closePicker() {
    pickerWrap.hidden = true;
    mapBtn.classList.remove('active');
    mapBtn.setAttribute('aria-expanded', 'false');
    mapBtn.textContent = `📍 ${t('pickOnMapBtn')}`;
    pickerMarker = null;
    destroyLocationPickerMap();
  }

  async function resolveFallbackCenter() {
    if (currentSelectedCoords) {
      return { lat: currentSelectedCoords.lat, lng: currentSelectedCoords.lng, zoom: 16, area: '', dropPin: true };
    }
    const typed = input.value.trim();
    if (typed.length >= 2) {
      const geo = await fetchGeocode({ address: typed });
      if (geo) {
        return { lat: geo.lat, lng: geo.lng, zoom: 15, area: geo.formattedAddress || typed, dropPin: false };
      }
    }
    const approx = await fetchApproxLocation();
    if (approx) {
      return { lat: approx.lat, lng: approx.lng, zoom: 13, area: approx.label, dropPin: false };
    }
    return { lat: 20.5937, lng: 78.9629, zoom: 5, area: '', dropPin: false };
  }

  gpsBtn.addEventListener('click', async () => {
    statusEl.hidden = false;
    statusEl.classList.remove('error', 'info');
    statusEl.textContent = t('gpsLocating');
    gpsBtn.disabled = true;

    try {
      const pos = await tryBrowserGps();
      await selectSpot(pos.coords.latitude, pos.coords.longitude, 'gpsFound', {
        centerMap: !pickerWrap.hidden
      });
    } catch {
      const center = await resolveFallbackCenter();
      let mapOpened = false;
      try {
        await openPickerAt(center.lat, center.lng, center.zoom, { dropPin: center.dropPin });
        mapOpened = true;
      } catch {
        mapOpened = false;
      }
      statusEl.hidden = false;
      if (mapOpened) {
        statusEl.classList.remove('error');
        statusEl.classList.add('info');
        statusEl.textContent = center.area
          ? t('gpsApproxFallback').replace('{area}', center.area)
          : t('gpsFallbackMap');
      } else {
        statusEl.classList.remove('info');
        statusEl.classList.add('error');
        statusEl.textContent = navigator.geolocation ? t('gpsDenied') : t('gpsUnavailable');
      }
    } finally {
      gpsBtn.disabled = false;
    }
  });

  mapBtn.addEventListener('click', async () => {
    if (!pickerWrap.hidden) {
      closePicker();
      return;
    }
    mapBtn.disabled = true;
    try {
      const center = await resolveFallbackCenter();
      await openPickerAt(center.lat, center.lng, center.zoom, { dropPin: center.dropPin });
    } catch {
      statusEl.hidden = false;
      statusEl.classList.remove('info');
      statusEl.classList.add('error');
      statusEl.textContent = t('gpsUnavailable');
    } finally {
      mapBtn.disabled = false;
    }
  });

  return {
    reset() {
      selectionSeq += 1;
      currentSelectedCoords = null;
      closePicker();
      statusEl.hidden = true;
      statusEl.textContent = '';
      statusEl.classList.remove('error', 'info');
    }
  };
}

async function waitForLeaflet(timeoutMs = 5000) {
  const start = Date.now();
  while (!window.L) {
    if (Date.now() - start > timeoutMs) throw new Error('leaflet-unavailable');
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return window.L;
}

function destroyHotspotsMap() {
  if (hotspotMapInstance) {
    try { hotspotMapInstance.remove(); } catch { /* ignore */ }
    hotspotMapInstance = null;
  }
  hotspotMarkers = new Map();
}

function isSafePhotoDataUrl(val) {
  return typeof val === 'string'
    && val.length >= 30
    && val.length <= 160000
    && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val);
}

function stopPhotoProofStream(videoEl) {
  if (activeProofStream) {
    activeProofStream.getTracks().forEach((track) => track.stop());
    activeProofStream = null;
  }
  if (videoEl) videoEl.srcObject = null;
}

function compressPhotoSource(sourceEl, srcWidth, srcHeight) {
  if (!srcWidth || !srcHeight) throw new Error(t('photoInvalidErr'));
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(t('photoInvalidErr'));

  const attempt = (maxDim, quality) => {
    const scale = Math.min(1, maxDim / Math.max(srcWidth, srcHeight));
    canvas.width = Math.max(1, Math.round(srcWidth * scale));
    canvas.height = Math.max(1, Math.round(srcHeight * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sourceEl, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  };

  for (const [maxDim, quality] of [[560, 0.72], [560, 0.58], [480, 0.5], [380, 0.45]]) {
    const url = attempt(maxDim, quality);
    if (url.length <= 155000 && isSafePhotoDataUrl(url)) return url;
  }
  throw new Error(t('photoInvalidErr'));
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      reject(new Error(t('photoInvalidErr')));
      return;
    }
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      try {
        resolve(compressPhotoSource(img, img.naturalWidth, img.naturalHeight));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error(t('photoInvalidErr')));
    };
    img.src = objUrl;
  });
}

function photoProofField(prefix, label) {
  return `<div class="dialog-field photo-proof-field"><label>${safeText(label)}</label><div class="photo-proof-box" id="${prefix}-box"><div class="photo-proof-preview" id="${prefix}-preview" hidden><img id="${prefix}-img" alt="${safeText(t('photoPreviewTitle'))}"><button type="button" class="photo-remove-btn" id="${prefix}-remove">${safeText(t('photoRemoveBtn'))}</button></div><div class="photo-proof-camera" id="${prefix}-camera-wrap" hidden><video id="${prefix}-video" autoplay playsinline muted></video><div class="photo-cam-actions"><button type="button" class="gps-btn photo-capture-btn" id="${prefix}-capture">◉ ${safeText(t('photoCaptureBtn'))}</button><button type="button" class="photo-cancel-btn" id="${prefix}-cam-cancel">${safeText(t('photoCancelCamBtn'))}</button></div></div><div class="photo-proof-controls" id="${prefix}-controls"><button type="button" class="gps-btn" id="${prefix}-cam-btn">📷 ${safeText(t('photoTakeBtn'))}</button><label class="gps-btn upload-control" for="${prefix}-file">🖼 ${safeText(t('photoUploadBtn'))}<input id="${prefix}-file" type="file" accept="image/*" capture="environment"></label></div><p class="photo-proof-status" id="${prefix}-status">${safeText(t('photoEmptyHint'))}</p></div></div>`;
}

function bindPhotoProof({ prefix, onChange }) {
  const previewWrap = document.querySelector(`#${prefix}-preview`);
  const previewImg = document.querySelector(`#${prefix}-img`);
  const removeBtn = document.querySelector(`#${prefix}-remove`);
  const camWrap = document.querySelector(`#${prefix}-camera-wrap`);
  const videoEl = document.querySelector(`#${prefix}-video`);
  const captureBtn = document.querySelector(`#${prefix}-capture`);
  const camCancelBtn = document.querySelector(`#${prefix}-cam-cancel`);
  const controls = document.querySelector(`#${prefix}-controls`);
  const camBtn = document.querySelector(`#${prefix}-cam-btn`);
  const fileInput = document.querySelector(`#${prefix}-file`);
  const statusEl = document.querySelector(`#${prefix}-status`);
  if (!previewWrap || !previewImg || !camWrap || !videoEl || !controls || !statusEl) return;

  const setReady = (dataUrl) => {
    stopPhotoProofStream(videoEl);
    camWrap.hidden = true;
    controls.hidden = false;
    previewImg.src = dataUrl;
    previewWrap.hidden = false;
    const kb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
    statusEl.textContent = t('photoReadyStatus').replace('{kb}', String(kb));
    statusEl.className = 'photo-proof-status ready';
    onChange(dataUrl);
  };

  const reset = (errMsg = '') => {
    stopPhotoProofStream(videoEl);
    camWrap.hidden = true;
    controls.hidden = false;
    previewWrap.hidden = true;
    previewImg.removeAttribute('src');
    if (fileInput) fileInput.value = '';
    statusEl.textContent = errMsg || t('photoEmptyHint');
    statusEl.className = errMsg ? 'photo-proof-status error' : 'photo-proof-status';
    onChange('');
  };

  camBtn?.addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      statusEl.textContent = t('photoCameraErr');
      statusEl.className = 'photo-proof-status error';
      return;
    }
    camBtn.disabled = true;
    try {
      stopPhotoProofStream(videoEl);
      activeProofStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      videoEl.srcObject = activeProofStream;
      await videoEl.play();
      camWrap.hidden = false;
      controls.hidden = true;
      statusEl.textContent = t('scanCameraReady');
      statusEl.className = 'photo-proof-status';
    } catch {
      stopPhotoProofStream(videoEl);
      statusEl.textContent = t('photoCameraErr');
      statusEl.className = 'photo-proof-status error';
    } finally {
      camBtn.disabled = false;
    }
  });

  captureBtn?.addEventListener('click', () => {
    try {
      const dataUrl = compressPhotoSource(videoEl, videoEl.videoWidth, videoEl.videoHeight);
      setReady(dataUrl);
    } catch (err) {
      statusEl.textContent = err.message || t('photoInvalidErr');
      statusEl.className = 'photo-proof-status error';
    }
  });

  camCancelBtn?.addEventListener('click', () => {
    stopPhotoProofStream(videoEl);
    camWrap.hidden = true;
    controls.hidden = false;
    statusEl.textContent = previewWrap.hidden ? t('photoEmptyHint') : statusEl.textContent;
  });

  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setReady(dataUrl);
    } catch (err) {
      reset(err.message || t('photoInvalidErr'));
    }
  });

  removeBtn?.addEventListener('click', () => reset());
  return { reset };
}

function openPhotoPreview(photoData, label) {
  if (!isSafePhotoDataUrl(photoData)) return;
  dialog.classList.remove('scan-dialog', 'privacy-dialog', 'help-dialog', 'wide-dialog');
  dialogTitle.textContent = t('photoPreviewTitle');
  dialogCopy.textContent = label || '';
  dialogFields.innerHTML = `<img class="photo-lightbox-img" alt="${safeText(t('photoPreviewTitle'))}">`;
  const img = dialogFields.querySelector('.photo-lightbox-img');
  if (img) img.src = photoData;
  dialogMessage.hidden = true;
  dialogMessage.classList.remove('error');
  dialogSubmit.innerHTML = `${safeText(t('closeBtn'))} <span>×</span>`;
  dialogSubmit.disabled = false;
  dialog.showModal();
}

let resetPickupPhotoUI = null;
let resetPickupLocationUI = null;

function openAction(action) {
  stopPhotoProofStream();
  destroyLocationPickerMap();
  const currentName = activeProfile?.name || activeUser?.displayName || '';
  const currentEmail = activeUser?.email || '';
  if (action === 'report') {
    pendingReportCoords = null;
    pendingReportPhotoData = '';
  }
  if (action === 'pickup') {
    pendingPickupPhotoData = '';
    resetPickupPhotoUI = null;
    resetPickupLocationUI = null;
  }
  if (action === 'feedback') feedbackSelectedStars = 5;
  if (action === 'track') {
    trackSearchQuery = '';
    trackStatusFilter = 'All';
    openEscalationReportId = '';
  }
  if (action === 'hotspots') {
    hotspotSearchQuery = '';
    hotspotSeverityFilter = 'All';
    destroyHotspotsMap();
  }

  const starButtons = [1, 2, 3, 4, 5]
    .map((n) => `<button type="button" class="star-btn active" data-star="${n}" aria-label="${safeText(t('starSelectedLabel').replace('{n}', String(n)))}">★</button>`)
    .join('');

  const actions = {
    report: {
      title: t('dlgReportTitle'),
      copy: t('dlgReportCopy'),
      fields: `<div class="tab-report-grid"><div>${selectField(t('issueTypeLabel'), 'issue-type', ['Litter on the street', 'Overflowing bin', 'Illegal dumping', 'Other'])}${selectField(t('urgencyLabel'), 'issue-urgency', ['Normal', 'High', 'Urgent'])}${locationWithGpsField(t('locationLabel'), 'issue-location', t('locationPlaceholder'), 'report')}</div><div class="tab-report-right">${photoProofField('report-photo', t('photoProofLabel'))}${areaField(t('noteLabel'), 'issue-note', t('notePlaceholder'), 1000)}<p class="field-hint" id="report-note-count">${safeText(t('noteCountHint').replace('{n}', '0'))}</p></div></div>`,
      button: t('dlgReportSubmit')
    },
    track: {
      title: t('dlgTrackTitle'),
      copy: t('dlgTrackCopy'),
      fields: `<div class="tab-toolbar"><input class="tab-search" id="track-search" type="search" placeholder="${safeText(t('trackSearchPlaceholder'))}"><div class="filter-chips" id="track-filters"><button type="button" class="filter-chip active" data-track-filter="All">${safeText(t('filterAll'))}</button><button type="button" class="filter-chip" data-track-filter="Received">${safeText(optLabel('Received'))}</button><button type="button" class="filter-chip" data-track-filter="In progress">${safeText(optLabel('In progress'))}</button><button type="button" class="filter-chip" data-track-filter="Resolved">${safeText(optLabel('Resolved'))}</button><button type="button" class="filter-chip" data-track-filter="FollowUp">${safeText(t('filterFollowUp'))}</button></div></div><div class="track-list" id="track-list"><div class="dialog-message">${safeText(t('loadingReports'))}</div></div>`,
      hideSubmit: true
    },
    pickup: {
      title: t('dlgPickupTitle'),
      copy: t('dlgPickupCopy'),
      fields: `${selectField(t('wasteTypeLabel'), 'pickup-type', ['Dry recyclables', 'E-waste', 'Garden waste', 'Other'])}${locationWithGpsField(t('pickupLocationLabel'), 'pickup-location', t('pickupLocationPlaceholder'), 'pickup')}<div class="reminder-grid-2">${inputField(t('preferredDateLabel'), 'pickup-date', '', 'date')}${selectField(t('timeSlotLabel'), 'pickup-slot', ['Morning (8-11 AM)', 'Afternoon (12-4 PM)', 'Evening (4-7 PM)', 'Anytime'])}</div>${photoProofField('pickup-photo', t('photoProofPickupLabel'))}`,
      side: `<div class="sublist-section"><h3>${safeText(t('pastPickupsTitle'))}</h3><div class="sublist-stack" id="pickup-list"><p class="reminder-empty">${safeText(t('loadingPickups'))}</p></div></div>`,
      button: t('dlgPickupSubmit')
    },
    hotspots: {
      title: t('dlgHotspotsTitle'),
      copy: t('dlgHotspotsCopy'),
      fields: `<div class="tab-toolbar hotspot-toolbar"><input class="tab-search" id="hotspot-search" type="search" placeholder="${safeText(t('hotspotSearchPlaceholder'))}"><div class="filter-chips" id="hotspot-filters"><button type="button" class="filter-chip active" data-hotspot-filter="All">${safeText(t('filterAll'))}</button><button type="button" class="filter-chip" data-hotspot-filter="high">${safeText(t('hotspotSeverityHigh'))}</button><button type="button" class="filter-chip" data-hotspot-filter="medium">${safeText(t('hotspotSeverityMedium'))}</button><button type="button" class="filter-chip" data-hotspot-filter="low">${safeText(t('hotspotSeverityLow'))}</button></div></div><div class="hotspot-map-wrap"><div class="hotspot-map" id="hotspot-map" aria-label="Interactive hotspots map"></div><p class="hotspot-map-status" id="hotspot-map-status">${safeText(t('hotspotMapLoading'))}</p></div>`,
      side: `<h3>${safeText(t('dlgHotspotsTitle'))}</h3><div class="hotspot-list" id="hotspot-list"><div class="dialog-message">${safeText(t('loadingHotspots'))}</div></div>`,
      hideSubmit: true
    },
    feedback: {
      title: t('dlgFeedbackTitle'),
      copy: t('dlgFeedbackCopy'),
      fields: `<div class="dialog-field"><label>${safeText(t('starRatingLabel'))}</label><div class="star-picker" id="star-picker" role="group" aria-label="${safeText(t('starRatingLabel'))}">${starButtons}<span class="star-caption" id="star-caption">${safeText(t('starSelectedLabel').replace('{n}', '5'))}</span></div></div>${selectField(t('feedbackCategoryLabel'), 'feedback-category', ['App experience', 'AI Bin scanner', 'Pickup service', 'Report tracking', 'Suggestion', 'Bug report'])}${areaField(t('feedbackLabel'), 'feedback-text', t('feedbackPlaceholder'), 2000)}`,
      side: `<div class="sublist-section"><h3>${safeText(t('pastFeedbackTitle'))}</h3><div class="sublist-stack" id="feedback-list"><p class="reminder-empty">${safeText(t('loadingFeedback'))}</p></div></div>`,
      button: t('dlgFeedbackSubmit')
    },
    reminder: {
      title: t('dlgReminderTitle'),
      copy: t('dlgReminderCopy'),
      fields: `<div class="dialog-field"><label>${safeText(t('quickPresetsLabel'))}</label><div class="preset-chips"><button type="button" class="preset-chip" data-preset="${safeText(t('presetWet'))}">🍃 ${safeText(t('presetWet'))}</button><button type="button" class="preset-chip" data-preset="${safeText(t('presetDry'))}">♻ ${safeText(t('presetDry'))}</button><button type="button" class="preset-chip" data-preset="${safeText(t('presetCompost'))}">🌱 ${safeText(t('presetCompost'))}</button><button type="button" class="preset-chip" data-preset="${safeText(t('presetEwaste'))}">🔋 ${safeText(t('presetEwaste'))}</button></div></div>${inputField(t('reminderLabel'), 'reminder-text', t('reminderPlaceholder'), 'text', 180)}<div class="reminder-grid-2">${inputField(t('dateLabel'), 'reminder-date', '', 'date')}${inputField(t('timeLabel'), 'reminder-time', '', 'time')}</div>${selectField(t('repeatLabel'), 'reminder-repeat', ['None', 'Daily', 'Weekly', 'Monthly'])}`,
      side: `<div class="reminder-list" id="reminder-list"><h3>${safeText(t('savedRemindersTitle'))}</h3><p class="reminder-empty">${safeText(t('loadingReminders'))}</p></div>`,
      button: t('dlgReminderSubmit')
    },
    scan: { title: t('dlgScanTitle'), copy: t('dlgScanCopy'), fields: scannerFields(), button: t('dlgScanClose') },
    privacy: { title: t('dlgPrivacyTitle'), copy: t('dlgPrivacyCopy'), fields: privacyContent(), button: t('closeBtn') },
    rewards: { title: t('rewardsTitle'), copy: t('rewardsCopy'), fields: rewardsDialogContent(), button: t('doneBtn') },
    help: { title: t('dlgHelpTitle'), copy: t('dlgHelpCopy'), fields: helpContentFor(currentLang, activeHelpTab), button: t('closeBtn') },
    settings: { title: t('dlgSettingsTitle'), copy: t('dlgSettingsCopy'), fields: `<p class="account-meta"><strong>${safeText(t('signedInAs'))}</strong> ${safeText(currentEmail)}<br><strong>${safeText(t('accountStatus'))}</strong> ${safeText(t('verifiedEmail'))}</p><div class="settings-lang-row"><label>${safeText(t('languageLabel'))}</label><div class="lang-switch" role="group" aria-label="Language"><button type="button" data-set-lang="en">EN</button><button type="button" data-set-lang="hi">हिंदी</button></div></div>${inputField(t('displayNameLabel'), 'profile-name', t('displayNamePlaceholder'), 'text', 80)}<button class="secondary-dialog-btn" id="dialog-logout-btn" type="button">${safeText(t('logOutBtn'))}</button><div class="settings-links-row"><button class="plain-button settings-privacy-link" id="settings-help-btn" type="button">${safeText(t('helpTutorial'))}</button><button class="plain-button settings-privacy-link" id="settings-privacy-btn" type="button">${safeText(t('readPrivacyBtn'))}</button></div>`, button: t('dlgSettingsSave') }
  };

  if (FULL_PAGE_ACTIONS.has(action)) {
    setTabView({ ...actions[action], action });
  } else {
    setDialog({ ...actions[action], action });
  }

  if (action === 'report') {
    bindGpsButton({
      prefix: 'report',
      inputId: 'issue-location',
      onCoords: (coords) => { pendingReportCoords = coords; }
    });
    bindPhotoProof({
      prefix: 'report-photo',
      onChange: (dataUrl) => { pendingReportPhotoData = dataUrl; }
    });
    const noteEl = document.querySelector('#issue-note');
    const countEl = document.querySelector('#report-note-count');
    noteEl?.addEventListener('input', () => {
      if (countEl) countEl.textContent = t('noteCountHint').replace('{n}', String(noteEl.value.length));
    });
  }

  if (action === 'track') {
    document.querySelector('#track-search')?.addEventListener('input', (e) => {
      trackSearchQuery = e.target.value.trim().toLowerCase();
      renderTrackList();
    });
    document.querySelectorAll('[data-track-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        trackStatusFilter = chip.dataset.trackFilter;
        document.querySelectorAll('[data-track-filter]').forEach((c) => c.classList.toggle('active', c === chip));
        renderTrackList();
      });
    });
    loadReports();
  }

  if (action === 'pickup') {
    const dateInput = document.querySelector('#pickup-date');
    if (dateInput) dateInput.min = todayIsoDate();
    const locCtrl = bindGpsButton({
      prefix: 'pickup',
      inputId: 'pickup-location'
    });
    resetPickupLocationUI = locCtrl?.reset || null;
    const photoCtrl = bindPhotoProof({
      prefix: 'pickup-photo',
      onChange: (dataUrl) => { pendingPickupPhotoData = dataUrl; }
    });
    resetPickupPhotoUI = photoCtrl?.reset || null;
    loadPickups();
  }

  if (action === 'hotspots') {
    document.querySelector('#hotspot-search')?.addEventListener('input', (e) => {
      hotspotSearchQuery = e.target.value.trim().toLowerCase();
      renderHotspotsView();
    });
    document.querySelectorAll('[data-hotspot-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        hotspotSeverityFilter = chip.dataset.hotspotFilter;
        document.querySelectorAll('[data-hotspot-filter]').forEach((c) => c.classList.toggle('active', c === chip));
        renderHotspotsView();
      });
    });
    loadHotspots();
  }

  if (action === 'feedback') {
    const starBtns = tabFields.querySelectorAll('[data-star]');
    const caption = document.querySelector('#star-caption');
    const paintStars = (val) => {
      feedbackSelectedStars = val;
      starBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.star) <= val));
      if (caption) caption.textContent = t('starSelectedLabel').replace('{n}', String(val));
    };
    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => paintStars(Number(btn.dataset.star)));
    });
    loadFeedbackHistory();
  }

  if (action === 'reminder') {
    tabFields.querySelectorAll('[data-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const input = document.querySelector('#reminder-text');
        if (input) {
          input.value = chip.dataset.preset || '';
          input.focus();
        }
      });
    });
    loadReminders();
  }

  if (action === 'help') {
    const tabButtons = dialogFields.querySelectorAll('[data-help-tab]');
    const panels = dialogFields.querySelectorAll('[data-help-panel]');
    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeHelpTab = btn.dataset.helpTab === 'dashboard' ? 'dashboard' : 'auth';
        tabButtons.forEach((other) => {
          const isActive = other.dataset.helpTab === activeHelpTab;
          other.classList.toggle('active', isActive);
          other.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        panels.forEach((panel) => {
          panel.hidden = panel.dataset.helpPanel !== activeHelpTab;
        });
      });
    });
  }
  if (action === 'settings') {
    document.querySelector('#profile-name').value = currentName;
    bindLangButtons(dialogFields);
    document.querySelector('#dialog-logout-btn').addEventListener('click', async () => {
      await signOut(auth);
      dialog.close();
      resetToAuthView();
    });
    document.querySelector('#settings-help-btn').addEventListener('click', () => {
      activeHelpTab = 'dashboard';
      openAction('help');
    });
    document.querySelector('#settings-privacy-btn').addEventListener('click', () => openAction('privacy'));
  }
  if (action === 'scan') setupScanner();
}

document.querySelectorAll('[data-open-privacy]').forEach((button) => button.addEventListener('click', () => openAction('privacy')));
document.querySelectorAll('[data-open-help]').forEach((button) => button.addEventListener('click', () => {
  activeHelpTab = button.dataset.openHelp === 'dashboard' ? 'dashboard' : 'auth';
  openAction('help');
}));
applyLanguage(currentLang);

document.querySelectorAll('[data-section]').forEach((button) => button.addEventListener('click', () => {
  if (button.dataset.section === 'home') closeTabView();
  else openAction(button.dataset.section);
}));
tabBack?.addEventListener('click', () => closeTabView());
document.querySelector('.app-header .brand')?.addEventListener('click', (event) => {
  event.preventDefault();
  closeTabView();
  window.scrollTo(0, 0);
});
document.querySelector('#scan-button').addEventListener('click', () => openAction('scan'));
document.querySelector('#points-pill').addEventListener('click', () => openAction('rewards'));
document.querySelector('#points-toast-close').addEventListener('click', dismissPointsToast);
document.querySelector('#points-toast-ok').addEventListener('click', dismissPointsToast);
document.querySelector('#points-toast-details').addEventListener('click', () => {
  dismissPointsToast();
  openAction('rewards');
});
document.querySelector('#settings-button').addEventListener('click', () => openAction('settings'));
document.querySelector('#mobile-settings').addEventListener('click', () => openAction('settings'));
document.querySelectorAll('[data-enter-dashboard]').forEach((button) => button.addEventListener('click', showDashboard));

function formatTimestamp(value) {
  if (!value) return 'Date not set';
  const date = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date not set' : date.toLocaleDateString();
}

function toMillis(value) {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function computeDiscountInfo(points) {
  let current = DISCOUNT_TIERS[0];
  let next = null;
  for (let i = 0; i < DISCOUNT_TIERS.length; i += 1) {
    if (points >= DISCOUNT_TIERS[i].min) {
      current = DISCOUNT_TIERS[i];
    } else if (!next) {
      next = DISCOUNT_TIERS[i];
    }
  }
  const maxMin = DISCOUNT_TIERS[DISCOUNT_TIERS.length - 1].min;
  const pct = Math.min(100, Math.round((points / maxMin) * 100));
  return { current, next, progressPct: pct };
}

function syncPointsToastText() {
  const { current } = computeDiscountInfo(latestPointsTotal);
  const titleEl = document.querySelector('#points-toast-title');
  const badgeEl = document.querySelector('#points-toast-badge');
  const bodyEl = document.querySelector('#points-toast-body');
  const detailsEl = document.querySelector('#points-toast-details');
  const okEl = document.querySelector('#points-toast-ok');
  if (titleEl) titleEl.textContent = t('toastTitle');
  if (badgeEl) badgeEl.textContent = t('toastBadge').replace('{disc}', String(current.percent));
  if (bodyEl) bodyEl.textContent = t('toastBody');
  if (detailsEl) detailsEl.textContent = t('toastDetails');
  if (okEl) okEl.textContent = t('toastOk');
}

function maybeShowWelcomePointsToast(uid) {
  if (!uid) return;
  try {
    if (localStorage.getItem(`${WELCOME_REWARD_PREFIX}${uid}`) === '1') return;
  } catch {
    // ignore storage errors
  }
  syncPointsToastText();
  const toast = document.querySelector('#points-toast');
  if (toast) toast.hidden = false;
}

function dismissPointsToast() {
  const toast = document.querySelector('#points-toast');
  if (toast) toast.hidden = true;
  if (auth.currentUser?.uid) {
    try { localStorage.setItem(`${WELCOME_REWARD_PREFIX}${auth.currentUser.uid}`, '1'); } catch { /* ignore */ }
  }
}

function rewardsDialogContent() {
  const { current, next, progressPct } = computeDiscountInfo(latestPointsTotal);
  const breakdown = t('rewardsBreakdown')
    .replace('{reports}', String(latestReportCount))
    .replace('{pts}', String(latestPointsTotal));
  const progressText = next
    ? t('rewardsNextLabel')
        .replace('{needed}', String(next.min - latestPointsTotal))
        .replace('{r}', String(Math.ceil((next.min - latestPointsTotal) / POINTS_PER_REPORT)))
        .replace('{next}', String(next.percent))
    : t('rewardsMaxLabel');

  const tiersHtml = DISCOUNT_TIERS.map((tier) => {
    const unlocked = latestPointsTotal >= tier.min;
    const isCurrent = current.min === tier.min;
    const cls = `rewards-tier${unlocked ? ' unlocked' : ''}${isCurrent ? ' current' : ''}`;
    return `<div class="${cls}"><strong>${tier.min}+ ${safeText(t('rewardsTierUnit'))}</strong><span class="tier-badge">${safeText(t('rewardsOff').replace('{disc}', String(tier.percent)))}</span></div>`;
  }).join('');

  return `<div class="rewards-hero">
    <div class="rewards-stat"><span>${safeText(t('rewardsTotalLabel'))}</span><strong>${latestPointsTotal}</strong></div>
    <div class="rewards-stat accent"><span>${safeText(t('rewardsDiscountLabel'))}</span><strong>${current.percent}%</strong></div>
  </div>
  <div class="rewards-breakdown">${breakdown}</div>
  <div class="rewards-progress-wrap">
    <div class="rewards-progress-label"><span>${safeText(progressText)}</span><span>${progressPct}%</span></div>
    <div class="rewards-progress-track"><div class="rewards-progress-fill" style="width:${progressPct}%"></div></div>
  </div>
  <h3 class="rewards-tier-title">${safeText(t('rewardsTierTitle'))}</h3>
  <div class="rewards-tiers">${tiersHtml}</div>`;
}

async function refreshDashboard() {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return;
  try {
    const [reportsCountSnap, pickupsCountSnap] = await Promise.all([
      getCountFromServer(query(collection(db, 'reports'), where('userId', '==', uid))),
      getCountFromServer(query(collection(db, 'pickupRequests'), where('userId', '==', uid)))
    ]);
    latestReportCount = reportsCountSnap.data().count || 0;
    latestPickupCount = pickupsCountSnap.data().count || 0;
    latestPointsTotal = WELCOME_POINTS + latestReportCount * POINTS_PER_REPORT;
    document.querySelector('#impact-count').textContent = latestReportCount + latestPickupCount;
    document.querySelector('#points-total').textContent = latestPointsTotal;
    syncPointsToastText();
  } catch (error) {
    console.warn('Could not refresh dashboard counts:', error);
  }
}

function renderTrackList() {
  const container = document.querySelector('#track-list');
  if (!container) return;
  if (!trackReportsCache.length) {
    container.innerHTML = `<div class="dialog-message">${safeText(t('noReports'))}</div>`;
    return;
  }

  const filtered = trackReportsCache.filter((row) => {
    const esc = trackEscalationsByReport.get(row.id);
    if (trackStatusFilter === 'FollowUp' && !esc) return false;
    if (trackStatusFilter !== 'All' && trackStatusFilter !== 'FollowUp' && row.status !== trackStatusFilter) return false;
    if (trackSearchQuery) {
      const hay = `${row.reference} ${row.location} ${row.issueType} ${row.note || ''}`.toLowerCase();
      if (!hay.includes(trackSearchQuery)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    container.innerHTML = `<div class="dialog-message">${safeText(t('noMatchingReports'))}</div>`;
    return;
  }

  const steps = ['Received', 'In progress', 'Resolved'];
  container.innerHTML = filtered.map((row) => {
    const stepIndex = Math.max(0, steps.indexOf(row.status));
    const timelineHtml = steps.map((s, idx) => {
      const cls = `timeline-step${idx <= stepIndex ? ' reached' : ''}${idx === stepIndex ? ' current' : ''}`;
      return `<div class="${cls}"><span>${safeText(optLabel(s))}</span></div>`;
    }).join('');
    const urgencyVal = row.urgency || 'Normal';
    const urgencyCls = urgencyVal.toLowerCase();
    const esc = trackEscalationsByReport.get(row.id);
    const isEscOpen = openEscalationReportId === row.id;

    const footRight = esc
      ? `<span class="followup-chip">⚑ ${safeText(t('followUpBadge'))} ${safeText(optLabel(esc.status))}</span>`
      : `<button type="button" class="followup-btn" data-open-escalation="${safeText(row.id)}">⚑ ${safeText(t('issueNotResolvedBtn'))}</button>`;

    const inlineForm = isEscOpen ? `<div class="inline-escalation" data-esc-form="${safeText(row.id)}">
      <div class="dialog-field"><label for="esc-reason-${safeText(row.id)}">${safeText(t('escalationReasonLabel'))}</label><select class="dialog-select" id="esc-reason-${safeText(row.id)}">${['Still not cleaned', 'Partially cleaned', 'Marked resolved incorrectly', 'No response yet', 'Other'].map((r) => `<option value="${safeText(r)}">${safeText(optLabel(r))}</option>`).join('')}</select></div>
      <div class="dialog-field"><label for="esc-details-${safeText(row.id)}">${safeText(t('escalationDetailsLabel'))}</label><textarea class="dialog-textarea" id="esc-details-${safeText(row.id)}" maxlength="1000" placeholder="${safeText(t('escalationDetailsPlaceholder'))}"></textarea></div>
      <p class="inline-esc-msg" id="esc-msg-${safeText(row.id)}" hidden></p>
      <div class="inline-esc-actions"><button type="button" class="inline-esc-cancel" data-cancel-esc="${safeText(row.id)}">${safeText(t('escalationCancelBtn'))}</button><button type="button" class="inline-esc-submit" data-submit-esc="${safeText(row.id)}">${safeText(t('escalationSubmitBtn'))}</button></div>
    </div>` : '';

    let thumbHtml = '';
    if (isSafePhotoDataUrl(row.photoData)) {
      const key = `r:${row.id}`;
      photoPreviewMap.set(key, { src: row.photoData, label: `#${row.reference} · ${row.location}` });
      thumbHtml = `<button type="button" class="proof-thumb-btn" data-view-photo="${safeText(key)}" aria-label="${safeText(t('photoPreviewTitle'))}"><img src="${row.photoData}" alt="${safeText(t('photoPreviewTitle'))}"><span>🔍</span></button>`;
    }

    return `<article class="track-card">
      <div class="track-card-head">
        <div class="track-card-media">${thumbHtml}<div>
          <div class="track-ref-row"><strong>#${safeText(row.reference)}</strong><span class="urgency-badge ${safeText(urgencyCls)}">${safeText(optLabel(urgencyVal))}</span></div>
          <p class="track-loc">📍 ${safeText(row.location)}</p>
          <span class="track-meta">${safeText(optLabel(row.issueType))} · ${safeText(t('submittedOnLabel'))} ${safeText(formatTimestamp(row.createdAt))}</span>
        </div></div>
        <span class="status-pill ${safeText(statusPillClass(row.status))}">${safeText(optLabel(row.status))}</span>
      </div>
      <div class="timeline" aria-label="Report progress">${timelineHtml}</div>
      <div class="track-card-foot"><span class="track-meta">${row.note ? safeText(row.note.slice(0, 80)) : ''}</span>${footRight}</div>
      ${inlineForm}
    </article>`;
  }).join('');

  container.querySelectorAll('[data-view-photo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const entry = photoPreviewMap.get(btn.dataset.viewPhoto);
      if (entry) openPhotoPreview(entry.src, entry.label);
    });
  });

  container.querySelectorAll('[data-open-escalation]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openEscalationReportId = btn.dataset.openEscalation;
      renderTrackList();
    });
  });
  container.querySelectorAll('[data-cancel-esc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openEscalationReportId = '';
      renderTrackList();
    });
  });
  container.querySelectorAll('[data-submit-esc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const reportId = btn.dataset.submitEsc;
      const reportRow = trackReportsCache.find((r) => r.id === reportId);
      const user = auth.currentUser;
      const reasonEl = document.querySelector(`#esc-reason-${reportId}`);
      const detailsEl = document.querySelector(`#esc-details-${reportId}`);
      const msgEl = document.querySelector(`#esc-msg-${reportId}`);
      if (!reportRow || !user || !reasonEl || !detailsEl || !msgEl) return;

      const details = detailsEl.value.trim().slice(0, 1000);
      if (!details) {
        msgEl.textContent = currentLang === 'hi' ? 'कृपया संक्षिप्त विवरण लिखें।' : 'Please add a short detail about what is still unresolved.';
        msgEl.classList.add('error');
        msgEl.hidden = false;
        detailsEl.focus();
        return;
      }
      btn.disabled = true;
      try {
        const docRef = await addDoc(collection(db, 'escalations'), {
          userId: user.uid,
          reportId: reportRow.id,
          reportRef: reportRow.reference,
          location: reportRow.location,
          reason: reasonEl.value,
          details,
          status: 'Open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        trackEscalationsByReport.set(reportId, {
          id: docRef.id,
          reportId,
          reportRef: reportRow.reference,
          status: 'Open',
          reason: reasonEl.value,
          details
        });
        openEscalationReportId = '';
        renderTrackList();
        resultMessage(t('escalationSaved'));
      } catch (err) {
        try { handleFirestoreError(err, OperationType.CREATE, 'escalations'); } catch (handled) {
          msgEl.textContent = friendlyError(handled);
          msgEl.classList.add('error');
          msgEl.hidden = false;
          btn.disabled = false;
        }
      }
    });
  });
}

async function loadReports() {
  const uid = auth.currentUser?.uid;
  const container = document.querySelector('#track-list');
  if (!uid || !container) return;
  try {
    const [reportsSnap, escSnap] = await Promise.all([
      getDocs(query(collection(db, 'reports'), where('userId', '==', uid), limit(50))),
      getDocs(query(collection(db, 'escalations'), where('userId', '==', uid), limit(50))).catch(() => ({ docs: [] }))
    ]);
    if (currentAction !== 'track') return;
    trackReportsCache = reportsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
      .slice(0, 30);
    trackEscalationsByReport = new Map();
    escSnap.docs.forEach((d) => {
      const data = d.data();
      if (data.reportId) trackEscalationsByReport.set(data.reportId, { id: d.id, ...data });
    });
    renderTrackList();
  } catch (error) {
    try { handleFirestoreError(error, OperationType.LIST, 'reports'); } catch (handled) {
      if (currentAction === 'track' && container) {
        container.innerHTML = `<div class="dialog-message error">${safeText(friendlyError(handled))}</div>`;
      }
    }
  }
}

async function loadPickups() {
  const uid = auth.currentUser?.uid;
  const container = document.querySelector('#pickup-list');
  if (!uid || !container) return;
  try {
    const snap = await getDocs(query(collection(db, 'pickupRequests'), where('userId', '==', uid), limit(30)));
    if (currentAction !== 'pickup') return;
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
    if (!rows.length) {
      container.innerHTML = `<p class="reminder-empty">${safeText(t('noPickups'))}</p>`;
      return;
    }
    container.innerHTML = rows.map((row) => {
      const whenParts = [];
      if (row.preferredDate) whenParts.push(row.preferredDate);
      if (row.timeSlot) whenParts.push(optLabel(row.timeSlot));
      const cancelBtn = row.status === 'Requested'
        ? `<button type="button" class="cancel-pickup-btn" data-cancel-pickup="${safeText(row.id)}">${safeText(t('cancelPickupBtn'))}</button>`
        : '';
      let thumbHtml = '';
      if (isSafePhotoDataUrl(row.photoData)) {
        const key = `p:${row.id}`;
        photoPreviewMap.set(key, { src: row.photoData, label: `${optLabel(row.wasteType)} · ${row.location}` });
        thumbHtml = `<button type="button" class="proof-thumb-btn" data-view-photo="${safeText(key)}" aria-label="${safeText(t('photoPreviewTitle'))}"><img src="${row.photoData}" alt="${safeText(t('photoPreviewTitle'))}"><span>🔍</span></button>`;
      }
      return `<div class="pickup-item"><div class="pickup-item-main">${thumbHtml}<div><strong>${safeText(optLabel(row.wasteType))}</strong><small>📍 ${safeText(row.location)}${whenParts.length ? `<br>◷ ${safeText(whenParts.join(' · '))}` : ''}</small></div></div><div class="pickup-item-right"><span class="status-pill ${safeText(statusPillClass(row.status))}">${safeText(optLabel(row.status))}</span>${cancelBtn}</div></div>`;
    }).join('');
    container.querySelectorAll('[data-view-photo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = photoPreviewMap.get(btn.dataset.viewPhoto);
        if (entry) openPhotoPreview(entry.src, entry.label);
      });
    });
    container.querySelectorAll('[data-cancel-pickup]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!btn.classList.contains('armed')) {
          btn.classList.add('armed');
          btn.textContent = t('confirmCancelPrompt');
          setTimeout(() => {
            if (btn.isConnected && btn.classList.contains('armed')) {
              btn.classList.remove('armed');
              btn.textContent = t('cancelPickupBtn');
            }
          }, 4000);
          return;
        }
        const id = btn.dataset.cancelPickup;
        btn.disabled = true;
        try {
          await updateDoc(doc(db, 'pickupRequests', id), {
            status: 'Cancelled',
            updatedAt: serverTimestamp()
          });
          resultMessage(t('pickupCancelledMsg'));
          await loadPickups();
        } catch (err) {
          try { handleFirestoreError(err, OperationType.UPDATE, `pickupRequests/${id}`); } catch (handled) {
            resultMessage(friendlyError(handled), true);
            btn.disabled = false;
          }
        }
      });
    });
  } catch (error) {
    try { handleFirestoreError(error, OperationType.LIST, 'pickupRequests'); } catch (handled) {
      if (container) container.innerHTML = `<p class="reminder-empty">${safeText(friendlyError(handled))}</p>`;
    }
  }
}

async function initHotspotsMap(rows) {
  const mapEl = document.querySelector('#hotspot-map');
  const statusEl = document.querySelector('#hotspot-map-status');
  if (!mapEl || !statusEl) return;

  try {
    const L = await waitForLeaflet();
    if (currentAction !== 'hotspots' || !mapEl.isConnected) return;

    destroyHotspotsMap();
    const firstWithCoords = rows.find((r) => Number.isFinite(Number(r.lat)) && Number.isFinite(Number(r.lng)));
    const defaultCenter = firstWithCoords
      ? [Number(firstWithCoords.lat), Number(firstWithCoords.lng)]
      : [20.5937, 78.9629];

    hotspotMapInstance = L.map(mapEl, { zoomControl: true }).setView(defaultCenter, firstWithCoords ? 12 : 4);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(hotspotMapInstance);
    setTimeout(() => { hotspotMapInstance?.invalidateSize(); }, 180);

    const bounds = [];
    let pinnedCount = 0;
    let lookupCount = 0;

    for (const row of rows) {
      let lat = Number.isFinite(Number(row.lat)) ? Number(row.lat) : NaN;
      let lng = Number.isFinite(Number(row.lng)) ? Number(row.lng) : NaN;
      if ((!Number.isFinite(lat) || !Number.isFinite(lng)) && lookupCount < 6) {
        lookupCount += 1;
        const geo = await fetchGeocode({ address: row.location });
        if (geo) {
          lat = geo.lat;
          lng = geo.lng;
          row.lat = lat;
          row.lng = lng;
        }
      }
      if (currentAction !== 'hotspots' || !hotspotMapInstance) return;
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const cnt = Number(row.reportCount) || 1;
        const level = severityForCount(cnt);
        const unit = cnt === 1 ? t('recentReportSingular') : t('recentReportPlural');
        const icon = L.divIcon({
          className: 'cb-leaflet-pin',
          html: `<div class="hotspot-pin-dot ${safeText(level)}">${cnt}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14]
        });
        const marker = L.marker([lat, lng], { icon, title: row.location })
          .addTo(hotspotMapInstance)
          .bindPopup(`<strong>${safeText(row.location)}</strong><br>${cnt} ${safeText(unit)} · <b>${safeText(severityLabel(level))}</b>`);
        hotspotMarkers.set(row.id, marker);
        bounds.push([lat, lng]);
        pinnedCount += 1;
      }
    }

    if (pinnedCount > 1) {
      hotspotMapInstance.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else if (pinnedCount === 1) {
      hotspotMapInstance.setView(bounds[0], 14);
    }
    statusEl.textContent = pinnedCount > 0 ? t('hotspotTapToFocus') : t('hotspotMapUnavailable');
  } catch {
    if (statusEl) statusEl.textContent = t('hotspotMapUnavailable');
  }
}

function renderHotspotsView() {
  const listEl = document.querySelector('#hotspot-list');
  const statusEl = document.querySelector('#hotspot-map-status');
  if (!listEl) return;
  if (!hotspotsCache.length) {
    listEl.innerHTML = `<div class="dialog-message">${safeText(t('noHotspots'))}</div>`;
    return;
  }
  const filtered = hotspotsCache.filter((row) => {
    const level = severityForCount(Number(row.reportCount) || 1);
    if (hotspotSeverityFilter !== 'All' && level !== hotspotSeverityFilter) return false;
    if (hotspotSearchQuery && !String(row.location || '').toLowerCase().includes(hotspotSearchQuery)) return false;
    return true;
  });
  if (!filtered.length) {
    listEl.innerHTML = `<div class="dialog-message">${safeText(t('hotspotNoMatches'))}</div>`;
    return;
  }
  listEl.innerHTML = filtered.map((row) => {
    const count = Number(row.reportCount) || 0;
    const level = severityForCount(count);
    const unit = count === 1 ? t('recentReportSingular') : t('recentReportPlural');
    return `<button type="button" class="hotspot-row" data-focus-hotspot="${safeText(row.id)}">
      <div class="hotspot-row-main"><strong>📍 ${safeText(row.location)}</strong><small>${count} ${safeText(unit)}</small></div>
      <span class="severity-badge ${safeText(level)}">${safeText(severityLabel(level))}</span>
    </button>`;
  }).join('');

  listEl.querySelectorAll('[data-focus-hotspot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.focusHotspot;
      const marker = hotspotMarkers.get(id);
      if (marker && hotspotMapInstance) {
        hotspotMapInstance.setView(marker.getLatLng(), 15, { animate: true });
        marker.openPopup();
      } else if (statusEl) {
        statusEl.textContent = t('hotspotPinNotFound');
      }
    });
  });
}

async function loadHotspots() {
  const listEl = document.querySelector('#hotspot-list');
  try {
    const q = query(
      collection(db, 'hotspots'),
      where('reportCount', '>=', 1),
      orderBy('reportCount', 'desc'),
      limit(20)
    );
    const snapshot = await getDocs(q);
    if (currentAction !== 'hotspots') return;
    hotspotsCache = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderHotspotsView();
    initHotspotsMap(hotspotsCache);
  } catch (error) {
    try { handleFirestoreError(error, OperationType.LIST, 'hotspots'); } catch (handled) {
      if (currentAction === 'hotspots' && listEl) {
        listEl.innerHTML = `<div class="dialog-message error">${safeText(friendlyError(handled))}</div>`;
      }
    }
  }
}

async function loadFeedbackHistory() {
  const uid = auth.currentUser?.uid;
  const container = document.querySelector('#feedback-list');
  if (!uid || !container) return;
  try {
    const snap = await getDocs(query(collection(db, 'feedback'), where('userId', '==', uid), limit(20)));
    if (currentAction !== 'feedback') return;
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
    if (!rows.length) {
      container.innerHTML = `<p class="reminder-empty">${safeText(t('noFeedback'))}</p>`;
      return;
    }
    container.innerHTML = rows.map((row) => {
      const starNum = Number.isInteger(row.stars) ? row.stars : (row.rating === 'Great' ? 5 : row.rating === 'Good' ? 3 : 2);
      const starsStr = `${'★'.repeat(starNum)}${'☆'.repeat(Math.max(0, 5 - starNum))}`;
      const catHtml = row.category ? `<span class="cat-tag">${safeText(optLabel(row.category))}</span>` : '';
      return `<div class="feedback-item"><div><div><span class="feedback-stars-display" aria-label="${starNum} stars">${starsStr}</span>${catHtml}</div><small>${safeText(row.message)}</small></div><small>${safeText(formatTimestamp(row.createdAt))}</small></div>`;
    }).join('');
  } catch (error) {
    try { handleFirestoreError(error, OperationType.LIST, 'feedback'); } catch (handled) {
      if (container) container.innerHTML = `<p class="reminder-empty">${safeText(friendlyError(handled))}</p>`;
    }
  }
}

async function loadReminders() {
  const uid = auth.currentUser?.uid;
  const container = document.querySelector('#reminder-list');
  if (!uid || !container) return;
  try {
    const q = query(collection(db, 'reminders'), where('userId', '==', uid), limit(30));
    const snapshot = await getDocs(q);
    if (currentAction !== 'reminder') return;
    const rows = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const doneDiff = (a.completed ? 1 : 0) - (b.completed ? 1 : 0);
        return doneDiff !== 0 ? doneDiff : toMillis(b.createdAt) - toMillis(a.createdAt);
      });
    if (!rows.length) {
      container.innerHTML = `<h3>${safeText(t('savedRemindersTitle'))}</h3><p class="reminder-empty">${safeText(t('noReminders'))}</p>`;
      return;
    }
    const doneCount = rows.filter((r) => r.completed).length;
    const activeCount = rows.length - doneCount;
    const summary = t('reminderActiveCount').replace('{active}', String(activeCount)).replace('{done}', String(doneCount));
    container.innerHTML = `<h3><span>${safeText(t('savedRemindersTitle'))}</span><small>${safeText(summary)}</small></h3>${rows.map((row) => {
      const when = row.remindAt ? new Date(row.remindAt).toLocaleString() : t('noTimeSet');
      const repeatBadge = row.repeat && row.repeat !== 'None' ? `<span class="repeat-tag">↻ ${safeText(optLabel(row.repeat))}</span>` : '';
      const toggleLabel = row.completed ? t('markUndoBtn') : t('markDoneBtn');
      return `<div class="reminder-item${row.completed ? ' done' : ''}"><div><strong>${safeText(row.title)}${repeatBadge}</strong><small>${safeText(when)}</small></div><div class="reminder-actions"><button class="done-toggle-btn" type="button" data-toggle-reminder="${safeText(row.id)}" data-completed="${row.completed ? '1' : '0'}">${safeText(toggleLabel)}</button><button class="delete-btn" type="button" data-delete-reminder="${safeText(row.id)}">${safeText(t('removeBtn'))}</button></div></div>`;
    }).join('')}`;

    container.querySelectorAll('[data-toggle-reminder]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.toggleReminder;
        const nextCompleted = btn.dataset.completed !== '1';
        btn.disabled = true;
        try {
          await updateDoc(doc(db, 'reminders', id), { completed: nextCompleted });
          await loadReminders();
        } catch (err) {
          try { handleFirestoreError(err, OperationType.UPDATE, `reminders/${id}`); } catch (handled) {
            resultMessage(friendlyError(handled), true);
            btn.disabled = false;
          }
        }
      });
    });

    container.querySelectorAll('[data-delete-reminder]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.deleteReminder;
        btn.disabled = true;
        try {
          await deleteDoc(doc(db, 'reminders', id));
          await loadReminders();
        } catch (err) {
          try { handleFirestoreError(err, OperationType.DELETE, `reminders/${id}`); } catch (handled) {
            resultMessage(friendlyError(handled), true);
            btn.disabled = false;
          }
        }
      });
    });
  } catch (error) {
    try { handleFirestoreError(error, OperationType.LIST, 'reminders'); } catch (handled) {
      container.innerHTML = `<h3>${safeText(t('savedRemindersTitle'))}</h3><p class="reminder-empty">${safeText(friendlyError(handled))}</p>`;
    }
  }
}

// ---- AI Bin Scanner (on-device MobileNet + IndexedDB/localStorage history) ----
function stopScannerCamera() {
  if (scannerStream) scannerStream.getTracks().forEach((track) => track.stop());
  scannerStream = null;
  const video = document.querySelector('#scan-video');
  if (video) video.srcObject = null;
}

function clearScannerPhoto() {
  if (scannerPhotoUrl) URL.revokeObjectURL(scannerPhotoUrl);
  scannerPhotoUrl = null;
}

dialog.addEventListener('close', () => {
  stopScannerCamera();
  clearScannerPhoto();
  const photo = document.querySelector('#scan-photo');
  const upload = document.querySelector('#scan-upload');
  if (photo) { photo.removeAttribute('src'); photo.hidden = true; }
  if (upload) upload.value = '';
});

function openScanDatabase() {
  if (!window.indexedDB) return Promise.reject(new Error('IndexedDB is unavailable.'));
  if (!scanDbPromise) {
    scanDbPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(SCAN_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(SCAN_STORE_NAME)) {
          const store = database.createObjectStore(SCAN_STORE_NAME, { keyPath: 'id', autoIncrement: true });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open the local scan database.'));
      request.onblocked = () => reject(new Error('The local scan database is blocked by another tab.'));
    }).catch((error) => {
      scanDbPromise = null;
      throw error;
    });
  }
  return scanDbPromise;
}

function fallbackScanHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(SCAN_HISTORY_FALLBACK_KEY));
    return Array.isArray(history) ? history : [];
  } catch {
    return [];
  }
}

async function readRecentScans(limitCount = 5) {
  try {
    const database = await openScanDatabase();
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(SCAN_STORE_NAME, 'readonly');
      const request = transaction.objectStore(SCAN_STORE_NAME).index('createdAt').openCursor(null, 'prev');
      const rows = [];
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor && rows.length < limitCount) {
          rows.push(cursor.value);
          cursor.continue();
        } else resolve(rows);
      };
      request.onerror = () => reject(request.error || new Error('Could not read saved scans.'));
    });
  } catch {
    return fallbackScanHistory().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, limitCount);
  }
}

async function renderScanHistory() {
  const list = document.querySelector('#scan-history-list');
  if (!list) return;
  const rows = await readRecentScans();
  if (!rows.length) {
    list.innerHTML = `<p class="scan-history-empty">${safeText(t('scanHistoryEmpty'))}</p>`;
    return;
  }
  list.innerHTML = rows.map((row) => {
    const date = new Date(row.createdAt);
    const dateLabel = Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
    const match = row.source === 'AI' ? `AI${Number.isFinite(row.confidence) ? ` · ${Math.round(row.confidence * 100)}%` : ''}` : 'Manual';
    const color = ['green', 'blue', 'black', 'yellow', 'red'].includes(row.binColor) ? row.binColor : inferBinColor(row.bin);
    return `<article class="scan-history-row"><div><strong>${safeText(row.item)}</strong><span class="scan-history-bin ${safeText(color)}"><i class="bin-dot ${safeText(color)}" aria-hidden="true"></i>${safeText(row.bin)}</span><small>${safeText(row.guidance)}</small></div><time>${safeText(match)}${dateLabel ? ` · ${safeText(dateLabel)}` : ''}</time></article>`;
  }).join('');
}

function inferBinColor(binText) {
  const text = String(binText || '').toLowerCase();
  if (/green|हरा|wet|compost/.test(text)) return 'green';
  if (/blue|नीला|dry|recycl/.test(text)) return 'blue';
  if (/yellow|पीला|sanitary|biomed|medical|mask|diaper/.test(text)) return 'yellow';
  if (/red|लाल|hazard|e-waste|battery|chemical/.test(text)) return 'red';
  return 'black';
}

function binBadgeName(binColor) {
  const key = `binName${binColor[0].toUpperCase()}${binColor.slice(1)}`;
  return t(key);
}

async function saveScanRecord(record) {
  const savedRecord = { ...record, createdAt: new Date().toISOString() };
  try {
    const database = await openScanDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(SCAN_STORE_NAME, 'readwrite');
      transaction.objectStore(SCAN_STORE_NAME).add(savedRecord);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error('Could not save this scan.'));
      transaction.onabort = () => reject(transaction.error || new Error('The scan save was cancelled.'));
    });
  } catch {
    try {
      const rows = fallbackScanHistory();
      rows.unshift({ ...savedRecord, id: `${Date.now()}-${Math.random()}` });
      localStorage.setItem(SCAN_HISTORY_FALLBACK_KEY, JSON.stringify(rows.slice(0, 50)));
    } catch {
      return false;
    }
  }
  await renderScanHistory();
  return true;
}

function setupScanner() {
  const video = document.querySelector('#scan-video');
  const photo = document.querySelector('#scan-photo');
  const placeholder = document.querySelector('#scan-placeholder');
  const cameraButton = document.querySelector('#scan-camera');
  const upload = document.querySelector('#scan-upload');
  const aiButton = document.querySelector('#scan-ai');
  const status = document.querySelector('#scan-status');
  const result = document.querySelector('#scan-result');
  const canvas = document.querySelector('#scan-canvas');
  renderScanHistory();

  cameraButton.addEventListener('click', async () => {
    cameraButton.disabled = true;
    status.textContent = t('scanCameraWait');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera access is unavailable here. Choose a photo instead, or open the site on localhost or HTTPS.');
      stopScannerCamera();
      clearScannerPhoto();
      photo.hidden = true;
      scannerStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      video.srcObject = scannerStream;
      await video.play();
      video.hidden = false;
      placeholder.hidden = true;
      aiButton.disabled = false;
      status.textContent = t('scanCameraReady');
      result.hidden = true;
    } catch (error) {
      stopScannerCamera();
      video.hidden = true;
      photo.hidden = true;
      placeholder.hidden = false;
      aiButton.disabled = true;
      status.textContent = error.message || 'Could not open the camera. Choose a photo or use the manual item list.';
    } finally {
      cameraButton.disabled = false;
    }
  });

  upload.addEventListener('change', () => {
    const file = upload.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      status.textContent = 'Choose an image file to scan.';
      upload.value = '';
      return;
    }
    stopScannerCamera();
    clearScannerPhoto();
    scannerPhotoUrl = URL.createObjectURL(file);
    photo.onload = () => {
      photo.hidden = false;
      video.hidden = true;
      placeholder.hidden = true;
      aiButton.disabled = false;
      status.textContent = t('scanPhotoReady');
      result.hidden = true;
    };
    photo.onerror = () => { status.textContent = 'That photo could not be opened. Try another image.'; };
    photo.src = scannerPhotoUrl;
  });

  aiButton.addEventListener('click', async () => {
    aiButton.disabled = true;
    status.textContent = t('scanAnalyzing');
    result.hidden = true;
    try {
      const source = !photo.hidden ? photo : video;
      const sourceWidth = !photo.hidden ? photo.naturalWidth : video.videoWidth;
      const sourceHeight = !photo.hidden ? photo.naturalHeight : video.videoHeight;
      if (!sourceWidth || !sourceHeight) throw new Error('The image is not ready yet. Wait for the camera or photo preview to load.');

      const scale = Math.min(1, 1024 / Math.max(sourceWidth, sourceHeight));
      canvas.width = Math.max(1, Math.round(sourceWidth * scale));
      canvas.height = Math.max(1, Math.round(sourceHeight * scale));
      canvas.getContext('2d', { willReadFrequently: true }).drawImage(source, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const response = await fetch('/api/scan-waste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: 'image/jpeg',
          lang: currentLang
        })
      });

      const payload = await response.json().catch(() => ({}));
      if (currentAction !== 'scan') return;

      if (!response.ok) {
        throw new Error(payload?.error || 'Could not analyze the image right now.');
      }

      const binColor = ['green', 'blue', 'black', 'yellow', 'red'].includes(payload.binColor) ? payload.binColor : 'black';
      const confidencePct = Number.isFinite(payload.confidence) ? `${Math.round(payload.confidence * 100)}% match` : 'AI match';
      showScannerResult({
        title: payload.itemName || 'Waste item',
        binColor,
        binLabel: payload.binLabel || binBadgeName(binColor),
        material: payload.material || '',
        guidance: payload.guidance || '',
        prepTip: payload.prepTip || '',
        confidenceLabel: confidencePct
      });

      if (!payload.isWasteOrItem) {
        status.textContent = t('scanLowClarity');
      } else {
        const saved = await saveScanRecord({
          item: payload.itemName,
          bin: payload.binLabel || binBadgeName(binColor),
          binColor,
          guidance: payload.guidance || '',
          confidence: Number.isFinite(payload.confidence) ? payload.confidence : null,
          source: 'AI'
        });
        status.textContent = saved
          ? (currentLang === 'hi' ? 'स्थानीय नियमों की पुष्टि करें। परिणाम इस डिवाइस पर सहेजा गया।' : 'Check local rules for hazardous items. Result saved on this device.')
          : (currentLang === 'hi' ? 'स्थानीय नियमों की पुष्टि करें।' : 'Check local collection rules before disposal.');
      }
    } catch (error) {
      status.textContent = error.message || 'AI scanning is unavailable right now. You can still choose the item manually.';
    } finally {
      aiButton.disabled = false;
    }
  });

  document.querySelector('#scan-manual').addEventListener('click', async () => {
    const selected = document.querySelector('#scan-item').value;
    const recommendation = wasteRecommendation(selected);
    const binColor = recommendation?.color || 'black';
    const binLabel = recommendation?.bin || (currentLang === 'hi' ? 'काला डस्टबिन · सामान्य / गैर-रीसायकल कचरा' : 'Black Bin · General / Non-Recyclable Waste');
    const guidance = recommendation?.guidance || 'If unsure, check local municipal guidance before putting hazardous or electronic items in regular trash.';
    const prepTip = recommendation?.prepTip || '';
    showScannerResult({
      title: selected,
      binColor,
      binLabel,
      material: '',
      guidance,
      prepTip,
      confidenceLabel: currentLang === 'hi' ? 'मैनुअल चयन' : 'Manual selection'
    });
    const saved = await saveScanRecord({
      item: selected,
      bin: binLabel,
      binColor,
      guidance,
      confidence: null,
      source: 'Manual'
    });
    status.textContent = saved
      ? (currentLang === 'hi' ? 'सुझाव सामान्य मार्गदर्शन है। परिणाम इस डिवाइस पर सहेजा गया।' : 'Bin guidance is a general suggestion. Result saved on this device.')
      : (currentLang === 'hi' ? 'सुझाव सामान्य मार्गदर्शन है।' : 'Bin guidance is a general suggestion. Local rules can vary.');
  });
}

function wasteRecommendation(value) {
  const item = String(value || '').toLowerCase();
  if (/battery|electronic|charger|cable|chemical|paint|aerosol|bulb|cfl|tube light|pesticide|motor oil/.test(item)) {
    return {
      color: 'red',
      bin: currentLang === 'hi' ? 'लाल डस्टबिन · खतरनाक / ई-कचरा' : 'Red Bin · Hazardous / E-Waste',
      guidance: currentLang === 'hi'
        ? 'इसे सामान्य कचरे में न डालें। अधिकृत बैटरी, ई-कचरा या खतरनाक कचरा संग्रह केंद्र पर दें।'
        : 'Keep out of regular household bins. Take to an authorized battery, e-waste, or hazardous-waste drop-off point.',
      prepTip: currentLang === 'hi' ? 'केबल/बैटरी अलग रखें और लीक होने पर बंद थैली में दें।' : 'Keep batteries taped/sealed and electronics dry until drop-off.'
    };
  }
  if (/tissue|sanitary|pad|diaper|mask|bandage|medicine|medical|glove|swab|gauze/.test(item)) {
    return {
      color: 'yellow',
      bin: currentLang === 'hi' ? 'पीला डस्टबिन · सैनिटरी / बायोमेडिकल कचरा' : 'Yellow Bin · Sanitary / Biomedical Waste',
      guidance: currentLang === 'hi'
        ? 'सैनिटरी और मेडिकल कचरे को कागज़/बंद पैकेट में लपेटकर पीले डस्टबिन या विशेष संग्रह को दें।'
        : 'Wrap securely in paper or a sealed bag and dispose of via yellow sanitary/biomedical collection.',
      prepTip: currentLang === 'hi' ? 'सुरक्षा के लिए पहले अच्छी तरह लपेट लें।' : 'Wrap tightly and mark clearly before disposal.'
    };
  }
  if (/food|fruit|vegetable|peel|garden|leaves|flower|compost|leftover|tea|coffee/.test(item)) {
    return {
      color: 'green',
      bin: currentLang === 'hi' ? 'हरा डस्टबिन · गीला / जैविक कचरा' : 'Green Bin · Wet / Organic Waste',
      guidance: currentLang === 'hi'
        ? 'खाना और बगीचे का जैविक कचरा हरे डस्टबिन में डालें। संभव हो तो इसकी खाद बनाएँ।'
        : 'Place food scraps and organic garden waste in the green wet bin. Compost at home when possible.',
      prepTip: currentLang === 'hi' ? 'प्लास्टिक बैग या पैकेट हटाकर ही डालें।' : 'Remove any plastic bags, stickers, or rubber bands first.'
    };
  }
  if (/plastic bottle|paper|cardboard|metal|aluminum|can|glass/.test(item)) {
    return {
      color: 'blue',
      bin: currentLang === 'hi' ? 'नीला डस्टबिन · सूखा / रीसायकल कचरा' : 'Blue Bin · Dry / Recyclable Waste',
      guidance: currentLang === 'hi'
        ? 'साफ़ और सूखा रीसायकल कचरा नीले डस्टबिन में डालें ताकि इसकी सही रीसाइक्लिंग हो सके।'
        : 'Keep clean and dry recyclables in the blue bin so they can be sorted and recycled properly.',
      prepTip: currentLang === 'hi' ? 'बोतल/डिब्बा खाली करें, धोएँ और सुखाकर डालें।' : 'Empty, rinse clean, and let dry before tossing.'
    };
  }
  if (/chip|wrapper|foil|greasy|soiled|pizza|styrofoam|thermocol|ceramic|pottery|dust/.test(item)) {
    return {
      color: 'black',
      bin: currentLang === 'hi' ? 'काला डस्टबिन · सामान्य / गैर-रीसायकल कचरा' : 'Black Bin · General / Non-Recyclable Waste',
      guidance: currentLang === 'hi'
        ? 'चिकनाई से सने कागज़, चिप्स रैपर, थर्मोकोल और टूटे सिरेमिक रीसायकल नहीं होते — इन्हें काले डस्टबिन में डालें।'
        : 'Multi-layer snack wrappers, oily paper, styrofoam, and broken ceramics cannot be recycled—place them in the black general bin.',
      prepTip: currentLang === 'hi' ? 'तेज़ किनारों वाली चीज़ें कागज़ में लपेटकर डालें।' : 'Wrap sharp ceramic fragments safely in newspaper first.'
    };
  }
  return null;
}

function showScannerResult({ title, binColor = 'black', binLabel, material = '', guidance = '', prepTip = '', confidenceLabel = '' }) {
  const result = document.querySelector('#scan-result');
  if (!result) return;
  const safeColor = ['green', 'blue', 'black', 'yellow', 'red'].includes(binColor) ? binColor : 'black';
  result.className = `scanner-result bin-${safeColor}`;
  const materialHtml = material ? `<span><b>${safeText(t('scanMaterialLabel'))}</b> ${safeText(material)}</span>` : '';
  const prepHtml = prepTip ? `<div class="scan-prep"><b>${safeText(t('scanPrepLabel'))}</b> ${safeText(prepTip)}</div>` : '';
  result.innerHTML = `<div class="bin-result-head"><span class="bin-color-badge">${safeText(binBadgeName(safeColor))}</span><span class="scan-confidence">${safeText(confidenceLabel)}</span></div><strong>${safeText(title)}</strong><b>${safeText(binLabel)}</b>${materialHtml ? `<div class="scan-meta-row">${materialHtml}</div>` : ''}<p>${safeText(guidance)}</p>${prepHtml}`;
  result.hidden = false;
}

function resultMessage(message, isError = false) {
  const target = !tabView.hidden ? tabMessage : dialogMessage;
  target.textContent = message;
  target.classList.toggle('error', isError);
  target.hidden = false;
}

// ---- Tab & Dialog submit handler (Firestore writes) ----
async function handleActionSubmit(event) {
  const isTabMode = event?.currentTarget === tabSubmit;
  const activeSubmitBtn = isTabMode ? tabSubmit : dialogSubmit;

  if (!isTabMode) {
    if (currentAction !== 'settings') {
      dialog.close();
      return;
    }
  } else if (currentAction === 'done' || currentAction === 'track' || currentAction === 'hotspots') {
    closeTabView();
    return;
  }

  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    resultMessage('Your verified session has expired. Please log in again.', true);
    return;
  }

  activeSubmitBtn.disabled = true;
  try {
    if (currentAction === 'settings') {
      const name = document.querySelector('#profile-name').value.trim().slice(0, 80);
      if (!name) {
        resultMessage('Enter a display name before saving.', true);
        return;
      }
      await updateDoc(doc(db, 'users', user.uid), {
        name,
        updatedAt: serverTimestamp()
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
      await updateProfile(user, { displayName: name });
      activeProfile = { ...(activeProfile || {}), name };
      const firstName = name.split(/\s+/)[0] || name;
      document.querySelector('#user-name').textContent = firstName;
      document.querySelector('#user-avatar').textContent = firstName[0].toUpperCase();
      resultMessage(t('profileSaved'));
      dialogSubmit.innerHTML = `${safeText(t('doneBtn'))} <span>✓</span>`;
      currentAction = 'done';
      return;
    }

    if (currentAction === 'report') {
      const issueType = document.querySelector('#issue-type').value;
      const urgency = document.querySelector('#issue-urgency').value || 'Normal';
      const location = document.querySelector('#issue-location').value.trim().slice(0, 180);
      const note = document.querySelector('#issue-note').value.trim().slice(0, 1000);
      if (location.length < 2) {
        resultMessage(currentLang === 'hi' ? 'कृपया स्थान दर्ज करें (कम से कम 2 अक्षर) ताकि टीम सही जगह पहुँच सके।' : 'Add a location (at least 2 characters) so the team knows where to go.', true);
        return;
      }
      if (!isSafePhotoDataUrl(pendingReportPhotoData)) {
        resultMessage(t('photoRequiredErr'), true);
        return;
      }
      const randomTag = Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X').padEnd(6, '0');
      const reference = `CB-${randomTag}`;
      const hotspotId = slugifyLocation(location);
      const reportRef = doc(collection(db, 'reports'));
      const hotspotRef = doc(db, 'hotspots', hotspotId);
      const hasCoords = pendingReportCoords
        && Number.isFinite(pendingReportCoords.lat)
        && Number.isFinite(pendingReportCoords.lng);

      const reportDoc = {
        reference,
        userId: user.uid,
        issueType,
        urgency,
        location,
        note,
        photoData: pendingReportPhotoData,
        status: 'Received',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...(hasCoords ? { lat: pendingReportCoords.lat, lng: pendingReportCoords.lng } : {})
      };

      await runTransaction(db, async (tx) => {
        const hotspotSnap = await tx.get(hotspotRef);
        tx.set(reportRef, reportDoc);
        if (hotspotSnap.exists()) {
          tx.update(hotspotRef, {
            reportCount: increment(1),
            updatedAt: serverTimestamp(),
            ...(hasCoords ? { lat: pendingReportCoords.lat, lng: pendingReportCoords.lng } : {})
          });
        } else {
          tx.set(hotspotRef, {
            location,
            reportCount: 1,
            updatedAt: serverTimestamp(),
            ...(hasCoords ? { lat: pendingReportCoords.lat, lng: pendingReportCoords.lng } : {})
          });
        }
      }).catch((err) => handleFirestoreError(err, OperationType.WRITE, 'reports'));

      pendingReportCoords = null;
      pendingReportPhotoData = '';
      stopPhotoProofStream();
      await refreshDashboard();
      const { current } = computeDiscountInfo(latestPointsTotal);
      const bonusLine = t('reportBonusText')
        .replace('{pts}', String(latestPointsTotal))
        .replace('{disc}', String(current.percent));
      tabFields.innerHTML = `<div class="dialog-message copy-code-row"><span>${safeText(t('trackingCodeLabel'))} <b>#${safeText(reference)}</b></span><button type="button" class="copy-code-btn" id="copy-tracking-code">${safeText(t('copyCodeBtn'))}</button></div><div class="report-points-bonus">${safeText(bonusLine)}</div>`;
      document.querySelector('#copy-tracking-code')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        try {
          await navigator.clipboard.writeText(`#${reference}`);
          btn.textContent = t('copiedBtn');
          btn.classList.add('copied');
        } catch {
          btn.textContent = `#${reference}`;
        }
      });
      tabCopy.textContent = t('reportSavedCopy');
      tabMessage.hidden = true;
      tabSubmit.innerHTML = `${safeText(t('doneBtn'))} <span>✓</span>`;
      currentAction = 'done';
      return;
    }

    if (currentAction === 'pickup') {
      const wasteType = document.querySelector('#pickup-type').value;
      const location = document.querySelector('#pickup-location').value.trim().slice(0, 180);
      const preferredDate = (document.querySelector('#pickup-date').value || '').slice(0, 10);
      const timeSlot = document.querySelector('#pickup-slot').value || 'Anytime';
      if (location.length < 2) {
        resultMessage(currentLang === 'hi' ? 'कृपया पिकअप स्थान दर्ज करें (कम से कम 2 अक्षर)।' : 'Add a pickup location (at least 2 characters) to continue.', true);
        return;
      }
      if (!isSafePhotoDataUrl(pendingPickupPhotoData)) {
        resultMessage(t('photoRequiredErr'), true);
        return;
      }
      await addDoc(collection(db, 'pickupRequests'), {
        userId: user.uid,
        wasteType,
        location,
        preferredDate: /^\d{4}-\d{2}-\d{2}$/.test(preferredDate) ? preferredDate : '',
        timeSlot,
        photoData: pendingPickupPhotoData,
        status: 'Requested',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'pickupRequests'));

      document.querySelector('#pickup-location').value = '';
      document.querySelector('#pickup-date').value = '';
      pendingPickupPhotoData = '';
      if (resetPickupPhotoUI) resetPickupPhotoUI();
      if (resetPickupLocationUI) resetPickupLocationUI();
      resultMessage(t('pickupSavedCopy'));
      await Promise.all([refreshDashboard(), loadPickups()]);
      return;
    }

    if (currentAction === 'feedback') {
      const stars = Math.min(5, Math.max(1, Number(feedbackSelectedStars) || 5));
      const rating = starsToRating(stars);
      const category = document.querySelector('#feedback-category').value || 'App experience';
      const message = document.querySelector('#feedback-text').value.trim().slice(0, 2000);
      if (!message) {
        resultMessage(currentLang === 'hi' ? 'भेजने से पहले कृपया अपना सुझाव लिखें।' : 'Add a little feedback before sending.', true);
        return;
      }
      await addDoc(collection(db, 'feedback'), {
        userId: user.uid,
        rating,
        stars,
        category,
        message,
        createdAt: serverTimestamp()
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'feedback'));

      document.querySelector('#feedback-text').value = '';
      resultMessage(t('feedbackSavedCopy'));
      await loadFeedbackHistory();
      return;
    }

    if (currentAction === 'reminder') {
      const title = document.querySelector('#reminder-text').value.trim().slice(0, 180);
      const dateVal = document.querySelector('#reminder-date').value;
      const timeVal = document.querySelector('#reminder-time').value || '09:00';
      const repeat = document.querySelector('#reminder-repeat').value || 'None';
      if (!title) {
        resultMessage(currentLang === 'hi' ? 'कृपया पहले रिमाइंडर का नाम लिखें।' : 'Give your reminder a name first.', true);
        return;
      }
      const remindAt = dateVal ? new Date(`${dateVal}T${timeVal}:00`).toISOString() : '';
      await addDoc(collection(db, 'reminders'), {
        userId: user.uid,
        title,
        remindAt,
        repeat,
        completed: false,
        createdAt: serverTimestamp()
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'reminders'));

      document.querySelector('#reminder-text').value = '';
      document.querySelector('#reminder-date').value = '';
      document.querySelector('#reminder-time').value = '';
      document.querySelector('#reminder-repeat').value = 'None';
      resultMessage(t('reminderSaved'));
      await loadReminders();
    }
  } catch (error) {
    resultMessage(friendlyError(error), true);
  } finally {
    activeSubmitBtn.disabled = false;
  }
}

dialogSubmit.addEventListener('click', handleActionSubmit);
tabSubmit?.addEventListener('click', handleActionSubmit);

// ---- Auth readiness gate ----
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    if (pendingVerificationUser) return;
    resetToAuthView();
    return;
  }
  if (!user.emailVerified) {
    showVerificationScreen(user);
    return;
  }
  if (activeUser && activeUser.uid === user.uid) return;
  await enterAwareness(user);
});
