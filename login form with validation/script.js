/* ============================================================
   TASK 1 — LOGIN FORM WITH VALIDATION
   script.js
   ============================================================ */

// ────────────────────────────────────────────────────────────
// DOM REFERENCES
// ────────────────────────────────────────────────────────────
const card          = document.getElementById('card');
const cardShadow    = document.getElementById('cardShadow');
const loginForm     = document.getElementById('loginForm');
const emailInput    = document.getElementById('email');
const emailMsg      = document.getElementById('emailMsg');
const emailIcon     = document.getElementById('emailIcon');
const passInput     = document.getElementById('password');
const passMsg       = document.getElementById('passMsg');
const eyeBtn        = document.getElementById('eyeBtn');
const submitBtn     = document.getElementById('submitBtn');
const successOverlay = document.getElementById('successOverlay');

// ────────────────────────────────────────────────────────────
// 3D CARD TILT — follows mouse position
// ────────────────────────────────────────────────────────────
document.addEventListener('mousemove', (e) => {
  const cx = window.innerWidth  / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;   // -1 to +1
  const dy = (e.clientY - cy) / cy;   // -1 to +1

  const rotX =  dy * -12;  // tilt up/down
  const rotY =  dx *  12;  // tilt left/right

  card.style.transform        = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(10px)`;
  cardShadow.style.transform  = `translateX(${rotY * 1.5}px) translateY(${-rotX}px)`;
  cardShadow.style.opacity    = '0.8';
});

document.addEventListener('mouseleave', () => {
  card.style.transition       = 'transform 0.6s ease';
  card.style.transform        = 'rotateX(0) rotateY(0) translateZ(0)';
  cardShadow.style.transform  = 'none';
  setTimeout(() => (card.style.transition = ''), 600);
});

// ────────────────────────────────────────────────────────────
// HELPER — show / clear validation message
// ────────────────────────────────────────────────────────────
/**
 * @param {HTMLElement} msgEl   - the .validation-msg container
 * @param {string}      text    - message text (empty = hide)
 * @param {'err'|'ok'|null} type
 */
function setMsg(msgEl, text, type) {
  const span = msgEl.querySelector('.msg-text');
  span.textContent = text;
  msgEl.classList.remove('show', 'is-err', 'is-ok');
  if (type) {
    msgEl.classList.add('show', `is-${type}`);
  }
}

// ────────────────────────────────────────────────────────────
// EMAIL VALIDATION
// ────────────────────────────────────────────────────────────
/** Returns true if the email looks valid */
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

emailInput.addEventListener('input', () => {
  const val = emailInput.value.trim();

  if (!val) {
    // Empty — neutral state
    emailInput.classList.remove('err', 'ok');
    emailIcon.textContent = '';
    setMsg(emailMsg, '', null);
    return;
  }

  if (isValidEmail(val)) {
    emailInput.classList.remove('err');
    emailInput.classList.add('ok');
    emailIcon.textContent = '✅';
    setMsg(emailMsg, 'Looks good!', 'ok');
  } else {
    emailInput.classList.remove('ok');
    emailInput.classList.add('err');
    emailIcon.textContent = '❌';
    setMsg(emailMsg, 'Enter a valid email — e.g. user@domain.com', 'err');
  }
});

// Also validate on blur (when user tabs away)
emailInput.addEventListener('blur', () => {
  if (emailInput.value && !isValidEmail(emailInput.value.trim())) {
    setMsg(emailMsg, 'Enter a valid email address', 'err');
    emailMsg.classList.add('show');
  }
});

// ────────────────────────────────────────────────────────────
// PASSWORD VALIDATION
// ────────────────────────────────────────────────────────────
let passwordVisible = false;

// Toggle show / hide password
eyeBtn.addEventListener('click', () => {
  passwordVisible = !passwordVisible;
  passInput.type  = passwordVisible ? 'text' : 'password';
  eyeBtn.textContent = passwordVisible ? '🙈' : '👁';
});

passInput.addEventListener('input', () => {
  const val = passInput.value;

  if (!val) {
    passInput.classList.remove('err', 'ok');
    setMsg(passMsg, '', null);
    return;
  }

  const remaining = 8 - val.length;

  if (remaining > 0) {
    passInput.classList.remove('ok');
    passInput.classList.add('err');
    setMsg(
      passMsg,
      `Too short — need ${remaining} more character${remaining !== 1 ? 's' : ''}`,
      'err'
    );
  } else {
    passInput.classList.remove('err');
    passInput.classList.add('ok');
    setMsg(passMsg, 'Password accepted ✓', 'ok');
  }
});

// ────────────────────────────────────────────────────────────
// RIPPLE EFFECT on button click
// ────────────────────────────────────────────────────────────
submitBtn.addEventListener('click', (e) => {
  const rect = submitBtn.getBoundingClientRect();
  const size  = Math.max(rect.width, rect.height);
  const el    = document.createElement('span');

  el.className  = 'ripple-el';
  el.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    left: ${e.clientX - rect.left  - size / 2}px;
    top:  ${e.clientY - rect.top   - size / 2}px;
  `;

  submitBtn.appendChild(el);
  setTimeout(() => el.remove(), 600);
});

// ────────────────────────────────────────────────────────────
// FORM SUBMIT
// ────────────────────────────────────────────────────────────
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  let isValid = true;

  /* ----- Validate Email ----- */
  const emailVal = emailInput.value.trim();
  if (!emailVal || !isValidEmail(emailVal)) {
    emailInput.classList.add('err');
    setMsg(emailMsg, 'Please enter a valid email address', 'err');
    isValid = false;
  }

  /* ----- Validate Password ----- */
  const passVal = passInput.value;
  if (!passVal || passVal.length < 8) {
    passInput.classList.add('err');
    setMsg(passMsg, 'Password must be at least 8 characters', 'err');
    isValid = false;
  }

  /* ----- If invalid, shake the button and stop ----- */
  if (!isValid) {
    submitBtn.classList.add('shake');
    setTimeout(() => submitBtn.classList.remove('shake'), 400);
    return;
  }

  /* ----- All valid — simulate login ----- */
  submitBtn.classList.add('loading');
  submitBtn.querySelector('.btn-label').textContent = 'Signing in…';

  // Show success after 1.2 s (replace with real API call)
  setTimeout(() => {
    successOverlay.classList.add('show');
  }, 1200);
});