const express = require('express');
const { spawnSync } = require('child_process');
const router = express.Router();
const jwt = require('jsonwebtoken');
// 登录认证属教师身份信息，固定读写主库（不随班级切换）
const { getMainDb } = require('../db');
const { SECRET_KEY, authMiddleware, setAuthCookie, clearAuthCookie } = require('../middleware/auth');
const { hashPassword, verifyPassword, isHashed } = require('../auth-crypto');

function isLocal(req) {
  const ip = req.socket?.remoteAddress || '';
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}

function readDesktopAccount() {
  const script = [
    "Add-Type -AssemblyName System.Security",
    "$path = Join-Path $env:LOCALAPPDATA 'Yunzhao\\session.bin'",
    "if (-not (Test-Path -LiteralPath $path)) { exit 2 }",
    "$bytes = [IO.File]::ReadAllBytes($path)",
    "$plain = [Security.Cryptography.ProtectedData]::Unprotect($bytes, $null, 'CurrentUser')",
    "[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)",
    "[Console]::Out.Write([Text.Encoding]::UTF8.GetString($plain))"
  ].join('; ');
  const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
    encoding: 'utf8',
    windowsHide: true,
    timeout: 8000
  });
  if (result.status !== 0 || !result.stdout) return null;
  try {
    const data = JSON.parse(result.stdout);
    if (!data || typeof data !== 'object' || !data.id) return null;
    const username = String(data.username || '').trim();
    const name = String(data.name || username || 'Yunzhao').trim();
    return { name, username, email: String(data.email || '').trim() };
  } catch {
    return null;
  }
}

// POST /auth/desktop - 使用 Yunzhao 已经登录的账号，不再单独登录
router.post('/desktop', (req, res) => {
  if (!isLocal(req)) return res.status(403).json({ code: 403, message: '仅本机可进入', data: null });
  const account = readDesktopAccount();
  if (!account) return res.status(401).json({ code: 401, message: '请先在 Yunzhao 登录', data: null });
  const token = jwt.sign(
    { username: account.username || account.name, name: account.name, email: account.email },
    SECRET_KEY,
    { expiresIn: '12h' }
  );
  setAuthCookie(res, token);
  res.json({ code: 200, message: 'ok', data: { token, name: account.name, username: account.username, email: account.email } });
});

// POST /auth/login - 登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const db = await getMainDb();
    const settings = {};
    const rows = await db.all('SELECT key, value FROM settings WHERE key IN (?, ?)', ['auth_username', 'auth_password']);
    rows.forEach(r => settings[r.key] = r.value);

    const expectedUser = settings.auth_username || 'admin';
    const storedHash = settings.auth_password;
    if (!storedHash) {
      return res.status(401).json({ code: 401, message: '用户名或密码错误', data: null });
    }
    if (username !== expectedUser || !(await verifyPassword(password, storedHash))) {
      return res.status(401).json({ code: 401, message: '用户名或密码错误', data: null });
    }
    // Migrate any leftover plaintext on successful login.
    if (!isHashed(storedHash)) {
      await db.run('UPDATE settings SET value = ? WHERE key = ?', [await hashPassword(password), 'auth_password']);
    }

    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '7d' });
    setAuthCookie(res, token);
    res.json({ code: 200, message: '登录成功', data: { token, username } });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message, data: null });
  }
});

// GET /auth/check - 验证 token 是否有效
router.get('/check', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.json({ code: 401, message: '未登录', data: null });
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({ code: 200, message: 'ok', data: { username: decoded.username } });
  } catch (err) {
    res.json({ code: 401, message: '登录已过期', data: null });
  }
});

// PUT /auth/password - 修改密码（需要认证）
router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ code: 400, message: '新密码至少 8 位', data: null });
    }
    const db = await getMainDb();
    const row = await db.get('SELECT value FROM settings WHERE key = ?', ['auth_password']);
    if (!row?.value || !(await verifyPassword(oldPassword, row.value))) {
      return res.status(400).json({ code: 400, message: '原密码错误', data: null });
    }
    await db.run('UPDATE settings SET value = ? WHERE key = ?', [await hashPassword(newPassword), 'auth_password']);
    res.json({ code: 200, message: '密码修改成功', data: null });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message, data: null });
  }
});

// POST /auth/logout - 清除上传用的 cookie
router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ code: 200, message: 'ok', data: null });
});

module.exports = router;
