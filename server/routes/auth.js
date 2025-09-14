import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { isMongoEnabled } from '../db.js';
import { UserModel } from '../models/user.js';
import { createToken, requireAuth } from '../auth.js';
import { asyncHandler } from '../middlewares/error.js';

const router = Router();

function validateCredentials(username, password) {
  const fieldErrors = {};
  const u = typeof username === 'string' ? username.trim() : '';
  const p = typeof password === 'string' ? password : '';
  if (!u) fieldErrors.username = 'username is required';
  if (!p) fieldErrors.password = 'password is required';
  if (u && u.length < 3) fieldErrors.username = 'username must be at least 3 chars';
  if (p && p.length < 6) fieldErrors.password = 'password must be at least 6 chars';
  const ok = Object.keys(fieldErrors).length === 0;
  return { ok, username: u, password: p, fieldErrors };
}

// Registration: forbid creating admin, allow only non-admin users
router.post('/auth/register', asyncHandler(async (req, res) => {
  const { username, password } = req.body || {};
  const v = validateCredentials(username, password);
  if (!v.ok) return res.status(400).json({ message: 'invalid input', fieldErrors: v.fieldErrors });
  if (v.username === 'admin') return res.status(403).json({ message: 'admin registration is disabled' });

  // Fallback without MongoDB: issue a token for regular user
  if (!isMongoEnabled()) {
    const token = createToken({ sub: v.username, username: v.username, role: 'user' });
    return res.status(201).json({ token, user: { username: v.username, role: 'user' } });
  }

  const exists = await UserModel.findOne({ username: v.username });
  if (exists) return res.status(409).json({ message: 'user exists' });
  const passwordHash = bcrypt.hashSync(v.password, 10);
  const user = await UserModel.create({ username: v.username, passwordHash, role: 'user' });
  const token = createToken({ sub: user._id.toString(), username: user.username, role: user.role });
  res.status(201).json({ token, user: { username: user.username, role: user.role } });
}));

// Login: admin is always admin; create admin lazily if not exists (with ADMIN_PASSWORD)
router.post('/auth/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body || {};
  const v = validateCredentials(username, password);
  if (!v.ok) return res.status(400).json({ message: 'invalid input', fieldErrors: v.fieldErrors });

  const isAdminLogin = v.username === 'admin';

  // Fallback without MongoDB
  if (!isMongoEnabled()) {
    if (isAdminLogin) {
      const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
      if (v.password !== adminPass) return res.status(401).json({ message: 'invalid credentials' });
      const token = createToken({ sub: v.username, username: v.username, role: 'admin' });
      return res.json({ token, user: { username: v.username, role: 'admin' } });
    }
    const token = createToken({ sub: v.username, username: v.username, role: 'user' });
    return res.json({ token, user: { username: v.username, role: 'user' } });
  }

  // With MongoDB
  let user = await UserModel.findOne({ username: v.username });

  if (!user) {
    if (!isAdminLogin) return res.status(401).json({ message: 'invalid credentials' });
    // admin login and user not exists: create admin if password matches ADMIN_PASSWORD
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
    if (v.password !== adminPass) return res.status(401).json({ message: 'invalid credentials' });
    const passwordHash = bcrypt.hashSync(v.password, 10);
    user = await UserModel.create({ username: 'admin', passwordHash, role: 'admin' });
  } else {
    const ok = bcrypt.compareSync(v.password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'invalid credentials' });
  }

  // Ensure admin stays admin
  if (user.username === 'admin' && user.role !== 'admin') {
    user.role = 'admin';
    await user.save();
  }

  const token = createToken({ sub: user._id ? user._id.toString() : user.username, username: user.username, role: user.role });
  res.json({ token, user: { username: user.username, role: user.role } });
}));

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { username: req.user.username, role: req.user.role } });
});

export default router;
