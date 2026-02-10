// DOM elements
const lengthSlider = document.getElementById('length');
const lengthValue = document.getElementById('length-value');
const includeNumbers = document.getElementById('include-numbers');
const includeSpecial = document.getElementById('include-special');
const passwordInput = document.getElementById('password');
const generateBtn = document.getElementById('generate-btn');
const toggleVisibility = document.getElementById('toggle-visibility');
const strengthBar = document.getElementById('strength-bar');
const strengthLabel = document.getElementById('strength-label');

// Character sets
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// Update length display
lengthSlider.addEventListener('input', () => {
  lengthValue.textContent = lengthSlider.value;
});

// Generate password
function generatePassword() {
  const length = parseInt(lengthSlider.value, 10);
  let charset = LOWERCASE + UPPERCASE;

  if (includeNumbers.checked) charset += NUMBERS;
  if (includeSpecial.checked) charset += SPECIAL;

  let password = '';
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length];
  }

  passwordInput.value = password;
  updateStrength(password);
  passwordInput.type = 'text';
  toggleVisibility.textContent = 'ENCRYPT';
}

generateBtn.addEventListener('click', generatePassword);

// Toggle password visibility
toggleVisibility.addEventListener('click', () => {
  const type = passwordInput.type;
  passwordInput.type = type === 'password' ? 'text' : 'password';
  toggleVisibility.textContent = type === 'password' ? 'ENCRYPT' : 'DECRYPT';
});

// Calculate password strength
function getPasswordStrength(password) {
  if (!password || password.length === 0) {
    return { level: 'empty', score: 0 };
  }

  let score = 0;

  // Length
  if (password.length >= 8) score += 20;
  if (password.length >= 12) score += 15;
  if (password.length >= 16) score += 10;

  // Character variety
  if (/[a-z]/.test(password)) score += 10;
  if (/[A-Z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^a-zA-Z0-9]/.test(password)) score += 20;

  // Bonus for mix
  const types = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^a-zA-Z0-9]/.test(password)
  ].filter(Boolean).length;
  if (types >= 3) score += 10;

  // Cap at 100
  score = Math.min(score, 100);

  let level;
  if (score < 30) level = 'weak';
  else if (score < 60) level = 'fair';
  else if (score < 85) level = 'good';
  else level = 'very-strong';

  return { level, score };
}

function updateStrength(password) {
  const { level } = getPasswordStrength(password);

  strengthBar.className = 'strength-bar';
  strengthLabel.className = 'strength-label';

  if (level === 'empty') {
    strengthLabel.textContent = '// awaiting_input...';
    strengthLabel.classList.add('empty');
  } else {
    strengthBar.classList.add(level);
    strengthLabel.classList.add(level);

    const labels = {
      weak: '// WEAK - VULNERABLE',
      fair: '// FAIR - IMPROVE ENTRY',
      good: '// GOOD - ACCEPTABLE',
      'very-strong': '// VERY_STRONG - LOCKED'
    };
    strengthLabel.textContent = labels[level];
  }
}

passwordInput.addEventListener('input', () => updateStrength(passwordInput.value));
passwordInput.addEventListener('paste', () => setTimeout(() => updateStrength(passwordInput.value), 0));

// Initial state
updateStrength('');
