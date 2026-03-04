/* ============================================================
   TASK 2 — PASSWORD STRENGTH CHECKER
   script.js
   ============================================================ */

// ────────────────────────────────────────────────────────────
// DOM REFERENCES
// ────────────────────────────────────────────────────────────
const card          = document.getElementById('card');
const pwInput       = document.getElementById('pwInput');
const eyeToggle     = document.getElementById('eyeToggle');
const strengthLabel = document.getElementById('strengthLabel');
const scoreBadge    = document.getElementById('scoreBadge');
const scoreDisplay  = document.getElementById('scoreDisplay');
const scoreEmoji    = document.getElementById('scoreEmoji');
const scoreNum      = document.getElementById('scoreNum');
const progressRing  = document.getElementById('progressRing');
const progressLabel = document.getElementById('progressLabel');
const suggestBtn    = document.getElementById('suggestBtn');
const btnText       = document.getElementById('btnText');
const toast         = document.getElementById('toast');
const particlesEl   = document.getElementById('particles');

// Strength bars
const bars = ['sb1','sb2','sb3','sb4','sb5'].map(id => document.getElementById(id));

// Circumference of the SVG circle (r = 26)
const CIRCUMFERENCE = 2 * Math.PI * 26; // ≈ 163.4

// ────────────────────────────────────────────────────────────
// STRENGTH LEVEL DEFINITIONS
// ────────────────────────────────────────────────────────────
const LEVELS = [
  { label: 'Too Weak',    color: '#ef4444', emoji: '💀', bars: 1 },
  { label: 'Weak',        color: '#f97316', emoji: '😟', bars: 2 },
  { label: 'Fair',        color: '#eab308', emoji: '😐', bars: 3 },
  { label: 'Strong',      color: '#84cc16', emoji: '😎', bars: 4 },
  { label: 'Very Strong', color: '#22c55e', emoji: '🔥', bars: 5 },
];

// ────────────────────────────────────────────────────────────
// FLOATING PARTICLES — generated on load
// ────────────────────────────────────────────────────────────
function spawnParticles() {
  for (let i = 0; i < 30; i++) {
    const p    = document.createElement('div');
    const size = Math.random() * 3 + 1;

    p.className = 'particle';
    p.style.cssText = `
      width:                 ${size}px;
      height:                ${size}px;
      left:                  ${Math.random() * 100}%;
      bottom:                -10px;
      animation-duration:    ${Math.random() * 12 + 8}s;
      animation-delay:       ${Math.random() * 10}s;
      background:            ${Math.random() > 0.5 ? '#a855f7' : '#ec4899'};
    `;
    particlesEl.appendChild(p);
  }
}

spawnParticles();

// ────────────────────────────────────────────────────────────
// 3D CARD TILT — follows mouse position
// ────────────────────────────────────────────────────────────
document.addEventListener('mousemove', (e) => {
  const cx  = window.innerWidth  / 2;
  const cy  = window.innerHeight / 2;
  const rotX = ((e.clientY - cy) / cy) * -10;
  const rotY = ((e.clientX - cx) / cx) *  10;
  card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(8px)`;
});

document.addEventListener('mouseleave', () => {
  card.style.transition = 'transform 0.5s ease';
  card.style.transform  = 'rotateX(0) rotateY(0) translateZ(0)';
  setTimeout(() => (card.style.transition = ''), 500);
});

// ────────────────────────────────────────────────────────────
// EYE TOGGLE — show / hide password
// ────────────────────────────────────────────────────────────
let eyeOpen = false;

eyeToggle.addEventListener('click', () => {
  eyeOpen        = !eyeOpen;
  pwInput.type   = eyeOpen ? 'text' : 'password';
  eyeToggle.textContent = eyeOpen ? '🙈' : '👁';
});

// ────────────────────────────────────────────────────────────
// PASSWORD STRENGTH LOGIC
// ────────────────────────────────────────────────────────────

/**
 * Returns an object of boolean checks for each criterion
 */
function checkCriteria(pwd) {
  return {
    len:     pwd.length >= 8,
    upper:   /[A-Z]/.test(pwd),
    lower:   /[a-z]/.test(pwd),
    num:     /[0-9]/.test(pwd),
    special: /[^a-zA-Z0-9]/.test(pwd),
    len16:   pwd.length >= 16,
  };
}

/**
 * Update a single criterion card (met / unmet)
 */
function updateCriterion(id, met) {
  const el   = document.getElementById('crit-' + id);
  const icon = el.querySelector('.crit-icon');
  el.classList.toggle('met', met);
  icon.textContent = met ? '✅' : icon.dataset.orig;
}

/**
 * Reset the entire UI to its empty state
 */
function resetUI() {
  // Bars
  bars.forEach(b => {
    b.style.background = 'rgba(255,255,255,0.06)';
    b.style.boxShadow  = 'none';
    b.classList.remove('active');
  });

  // Labels
  strengthLabel.textContent = '—';
  strengthLabel.style.color  = 'var(--muted)';
  scoreBadge.textContent     = '0 / 6 criteria met';
  scoreBadge.style.color     = 'var(--muted)';

  // Score display
  scoreNum.textContent        = '0%';
  scoreNum.style.color        = 'var(--muted)';
  scoreEmoji.textContent      = '🔒';
  progressRing.style.strokeDashoffset = CIRCUMFERENCE;
  progressRing.style.stroke   = '#a855f7';
  progressLabel.textContent   = '0%';
  progressLabel.style.color   = 'var(--muted)';
  scoreDisplay.classList.remove('active');

  // Criteria cards
  ['len','upper','lower','num','special','len16'].forEach(k => {
    const el   = document.getElementById('crit-' + k);
    const icon = el.querySelector('.crit-icon');
    el.classList.remove('met');
    icon.textContent = icon.dataset.orig;
  });
}

let lastEmoji = '';

pwInput.addEventListener('input', () => {
  const pwd = pwInput.value;
  if (!pwd) { resetUI(); return; }

  const checks     = checkCriteria(pwd);
  const basicScore = ['len','upper','lower','num','special'].filter(k => checks[k]).length;
  const totalMet   = Object.values(checks).filter(Boolean).length;
  const pct        = Math.round((basicScore / 5) * 100);

  // Update criterion cards
  Object.entries(checks).forEach(([k, v]) => updateCriterion(k, v));

  // Determine level (0–4 index by basicScore, floored at 0)
  const levelIdx = Math.max(0, Math.min(4, basicScore - 1));
  const level    = basicScore > 0 ? LEVELS[levelIdx] : LEVELS[0];

  // Bars
  bars.forEach((b, i) => {
    if (i < level.bars) {
      b.style.background = level.color;
      b.style.boxShadow  = `0 0 8px ${level.color}60`;
      b.classList.add('active');
    } else {
      b.style.background = 'rgba(255,255,255,0.06)';
      b.style.boxShadow  = 'none';
      b.classList.remove('active');
    }
  });

  // Strength label
  strengthLabel.textContent = level.label;
  strengthLabel.style.color  = level.color;

  // Badge
  scoreBadge.textContent = `${totalMet} / 6 criteria met`;
  scoreBadge.style.color  = level.color;

  // Score number
  scoreNum.textContent = `${pct}%`;
  scoreNum.style.color  = level.color;
  scoreDisplay.classList.add('active');

  // Emoji (animate on change)
  if (level.emoji !== lastEmoji) {
    scoreEmoji.classList.remove('bounce');
    void scoreEmoji.offsetWidth;          // reflow to restart animation
    scoreEmoji.classList.add('bounce');
    lastEmoji = level.emoji;
  }
  scoreEmoji.textContent = level.emoji;

  // SVG ring
  const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;
  progressRing.style.strokeDashoffset = offset;
  progressRing.style.stroke            = level.color;
  progressLabel.textContent = `${pct}%`;
  progressLabel.style.color  = level.color;
});

// ────────────────────────────────────────────────────────────
// GENERATE STRONG PASSWORD
// ────────────────────────────────────────────────────────────
const CHARS = {
  upper:   'ABCDEFGHJKMNPQRSTUVWXYZ',
  lower:   'abcdefghjkmnpqrstuvwxyz',
  nums:    '23456789',
  special: '!@#$%^&*-_=+?',
};

function generatePassword(length = 18) {
  const all = CHARS.upper + CHARS.lower + CHARS.nums + CHARS.special;
  let pwd = '';

  // Guarantee at least one character from every group
  pwd += CHARS.upper  [Math.floor(Math.random() * CHARS.upper.length)];
  pwd += CHARS.lower  [Math.floor(Math.random() * CHARS.lower.length)];
  pwd += CHARS.nums   [Math.floor(Math.random() * CHARS.nums.length)];
  pwd += CHARS.special[Math.floor(Math.random() * CHARS.special.length)];

  // Fill the rest
  for (let i = 4; i < length; i++) {
    pwd += all[Math.floor(Math.random() * all.length)];
  }

  // Shuffle with Fisher-Yates
  const arr = pwd.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join('');
}

suggestBtn.addEventListener('click', () => {
  const pwd = generatePassword();

  // Fill the input and trigger strength analysis
  pwInput.value = pwd;
  pwInput.type  = 'text';
  eyeOpen       = true;
  eyeToggle.textContent = '🙈';
  pwInput.dispatchEvent(new Event('input'));

  // Copy to clipboard
  navigator.clipboard.writeText(pwd).catch(() => {
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = pwd;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  });

  // Show toast
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);

  // Button text feedback
  btnText.textContent = '✓ Generated & Copied!';
  setTimeout(() => { btnText.textContent = '⚡ Generate Strong Password'; }, 2500);
});