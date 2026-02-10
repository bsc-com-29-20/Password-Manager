#!/usr/bin/env node

import readline from 'readline';
import crypto from 'crypto';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m',
};

const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?';

function prompt(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

function getPasswordStrength(password) {
  if (!password || password.length === 0) return { level: 'empty', score: 0 };

  let score = 0;
  if (password.length >= 8) score += 20;
  if (password.length >= 12) score += 15;
  if (password.length >= 16) score += 10;
  if (/[a-z]/.test(password)) score += 10;
  if (/[A-Z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^a-zA-Z0-9]/.test(password)) score += 20;

  const types = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((r) => r.test(password)).length;
  if (types >= 3) score += 10;

  score = Math.min(score, 100);

  let level;
  if (score < 30) level = 'weak';
  else if (score < 60) level = 'fair';
  else if (score < 85) level = 'good';
  else level = 'very-strong';

  return { level, score };
}

function colorizeStrength(level) {
  const styles = {
    weak: `${COLORS.red}WEAK${COLORS.reset}`,
    fair: `${COLORS.yellow}FAIR${COLORS.reset}`,
    good: `${COLORS.green}GOOD${COLORS.reset}`,
    'very-strong': `${COLORS.green}VERY STRONG${COLORS.reset}`,
  };
  return styles[level] || level;
}

function generatePassword(length, includeNumbers, includeSpecial) {
  let charset = LOWERCASE + UPPERCASE;
  if (includeNumbers) charset += NUMBERS;
  if (includeSpecial) charset += SPECIAL;

  let password = '';
  const array = new Uint8Array(length);
  crypto.randomFillSync(array);
  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length];
  }
  return password;
}

function printHeader() {
  console.log(`\n${COLORS.cyan}  // PASSWORD_STRENGTH_CHECKER.EXE${COLORS.reset}`);
  console.log(`${COLORS.dim}  ─────────────────────────────────${COLORS.reset}\n`);
}

async function main() {
  printHeader();

  const lengthInput = await prompt(`${COLORS.cyan}>${COLORS.reset} Password length (6-32) [12]: `);
  const length = Math.min(32, Math.max(6, parseInt(lengthInput) || 12));

  const numbersInput = await prompt(`${COLORS.cyan}>${COLORS.reset} Include numbers? (y/n) [y]: `);
  const includeNumbers = numbersInput.toLowerCase() !== 'n';

  const specialInput = await prompt(`${COLORS.cyan}>${COLORS.reset} Include special chars? (y/n) [y]: `);
  const includeSpecial = specialInput.toLowerCase() !== 'n';

  const modeInput = await prompt(`\n${COLORS.cyan}>${COLORS.reset} (g)enerate or (c)heck password? [g]: `);
  const mode = modeInput.toLowerCase() === 'c' ? 'check' : 'generate';

  if (mode === 'generate') {
    const password = generatePassword(length, includeNumbers, includeSpecial);
    const { level } = getPasswordStrength(password);

    console.log(`\n${COLORS.dim}  Generated:${COLORS.reset} ${password}`);
    console.log(`${COLORS.dim}  Strength:${COLORS.reset} ${colorizeStrength(level)}\n`);
  } else {
    const password = await prompt(`${COLORS.cyan}>${COLORS.reset} Enter password: `);
    const { level } = getPasswordStrength(password);

    if (level === 'empty') {
      console.log(`\n${COLORS.dim}  No password entered.${COLORS.reset}\n`);
    } else {
      console.log(`\n${COLORS.dim}  Strength:${COLORS.reset} ${colorizeStrength(level)}\n`);
    }
  }

  rl.close();
}

main().catch(console.error);
