const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Per-install JWT secret beside the backend (generated on first run).
const SECRET_FILE = path.join(__dirname, '..', '.jwt-secret');

function loadOrCreateSecret() {
  try {
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
  } catch {
    /* regenerate below */
  }
  const secret = crypto.randomBytes(48).toString('hex');
  try {
    fs.writeFileSync(SECRET_FILE, secret, { encoding: 'utf8', mode: 0o600 });
  } catch (err) {
    console.error('[auth] failed to persist JWT secret:', err.message);
  }
  return secret;
}

const SECRET_KEY = loadOrCreateSecret();

function tokenFromRequest(req) {
  const header = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (header) return header;
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/(?:^|;\s*)tw_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

// 验证 token 中间件（Authorization Bearer 或 tw_token cookie，供 /uploads 的 <img> 使用）
const authMiddleware = (req, res, next) => {
  const token = tokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录', data: null });
  }
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, message: '登录已过期', data: null });
  }
};

function setAuthCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    `tw_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict`
  );
}

function clearAuthCookie(res) {
  res.setHeader('Set-Cookie', 'tw_token=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');
}

module.exports = { authMiddleware, SECRET_KEY, setAuthCookie, clearAuthCookie, tokenFromRequest };
