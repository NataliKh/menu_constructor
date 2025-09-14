import { Router } from 'express';
import { isMongoEnabled } from '../db.js';
import { UserModel } from '../models/user.js';
import { createToken, requireAuth } from '../auth.js';
import { asyncHandler } from '../middlewares/error.js';

const router = Router();

router.post('/auth/register', asyncHandler(async (req, res) => {
  if (!isMongoEnabled()) return res.status(501).json({ message: 'MongoDB required' });
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ message: 'username/password required' });
  const bcrypt = await import('bcryptjs');
  const exists = await UserModel.findOne({ username });
  if (exists) return res.status(409).json({ message: 'user exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await UserModel.create({ username, passwordHash, role: 'user' });
  const token = createToken({ sub: user._id.toString(), username: user.username, role: user.role });
  res.status(201).json({ token, user: { username: user.username, role: user.role } });
}));

router.post('/auth/login', asyncHandler(async (req, res) => {
  if (!isMongoEnabled()) return res.status(501).json({ message: 'MongoDB required' });
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ message: 'username/password required' });
  const bcrypt = await import('bcryptjs');
  const user = await UserModel.findOne({ username });
  if (!user) return res.status(401).json({ message: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'invalid credentials' });
  const token = createToken({ sub: user._id.toString(), username: user.username, role: user.role });
  res.json({ token, user: { username: user.username, role: user.role } });
}));

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { username: req.user.username, role: req.user.role } });
});

export default router;

