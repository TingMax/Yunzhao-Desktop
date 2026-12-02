const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);

// Stored form: scrypt$N$r$p$saltHex$hashHex
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 64;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = await scrypt(String(password), salt, KEY_LEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('hex')}$${Buffer.from(derived).toString('hex')}`;
}

function isHashed(value) {
  return typeof value === 'string' && value.startsWith('scrypt$');
}

async function verifyPassword(password, stored) {
  if (!stored) return false;
  if (!isHashed(stored)) {
    // Legacy plaintext (pre-migration): constant-time compare, then caller must re-hash.
    const a = Buffer.from(String(password));
    const b = Buffer.from(String(stored));
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const N = parseInt(parts[1], 10);
  const r = parseInt(parts[2], 10);
  const p = parseInt(parts[3], 10);
  const salt = Buffer.from(parts[4], 'hex');
  const expected = Buffer.from(parts[5], 'hex');
  if (!salt.length || !expected.length) return false;
  const derived = await scrypt(String(password), salt, expected.length, { N, r, p });
  return crypto.timingSafeEqual(Buffer.from(derived), expected);
}

function randomPassword(bytes = 12) {
  return crypto.randomBytes(bytes).toString('base64url');
}

module.exports = { hashPassword, verifyPassword, isHashed, randomPassword };
