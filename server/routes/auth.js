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
  if (!u) fieldErrors.username = 'Логин обязателен';
  if (!p) fieldErrors.password = 'Пароль обязателен';
  if (u && u.length < 3) fieldErrors.username = 'Минимальная длина логина — 3 символа';
  if (p && p.length < 6) fieldErrors.password = 'Минимальная длина пароля — 6 символов';
  const ok = Object.keys(fieldErrors).length === 0;
  return { ok, username: u, password: p, fieldErrors };
}

router.post('/auth/register', asyncHandler(async (req, res) => {
  if (!isMongoEnabled()) return res.status(501).json({ message: 'MongoDB required' });
  const { username, password } = req.body || {};
  const v = validateCredentials(username, password);
  if (!v.ok) return res.status(400).json({ message: 'Некорректные данные', fieldErrors: v.fieldErrors });
  const exists = await UserModel.findOne({ username: v.username });
  if (exists) return res.status(409).json({ message: 'user exists' });
  const passwordHash = bcrypt.hashSync(v.password, 10);
  const user = await UserModel.create({ username: v.username, passwordHash, role: 'user' });
  const token = createToken({ sub: user._id.toString(), username: user.username, role: user.role });
  res.status(201).json({ token, user: { username: user.username, role: user.role } });
}));

router.post('/auth/login', asyncHandler(async (req, res) => {
  if (!isMongoEnabled()) return res.status(501).json({ message: 'MongoDB required' });
  const { username, password } = req.body || {};
  const v = validateCredentials(username, password);
  if (!v.ok) return res.status(400).json({ message: 'Некорректные данные', fieldErrors: v.fieldErrors });
  const user = await UserModel.findOne({ username: v.username });
  if (!user) return res.status(401).json({ message: 'invalid credentials' });
  const ok = bcrypt.compareSync(v.password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'invalid credentials' });
  const token = createToken({ sub: user._id.toString(), username: user.username, role: user.role });
  res.json({ token, user: { username: user.username, role: user.role } });
}));

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { username: req.user.username, role: req.user.role } });
});

export default router;
