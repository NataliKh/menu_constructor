import { Router } from 'express';
import { randomUUID } from 'crypto';
import { isMongoEnabled } from '../db.js';
import { MenuModel } from '../models/menu.js';
import { requireAuth } from '../auth.js';
import { asyncHandler } from '../middlewares/error.js';
import { ensureDataFiles, readJSON, writeJSON, menusFile } from '../storage/files.js';

const router = Router();

router.get('/menus', asyncHandler(async (req, res) => {
  if (isMongoEnabled()) {
    const list = await MenuModel.find({}).sort({ createdAt: -1 }).lean();
    return res.json(list.map(m => ({ id: m._id, name: m.name, items: m.items })));
  }
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  res.json(list);
}));

router.get('/menus/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (isMongoEnabled()) {
    const found = await MenuModel.findById(id).lean();
    if (!found) return res.status(404).json({ message: 'not found' });
    return res.json({ id: found._id, name: found.name, items: found.items });
  }
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  const found = list.find((m) => m.id === id);
  if (!found) return res.status(404).json({ message: 'not found' });
  res.json(found);
}));

router.post('/menus', requireAuth, asyncHandler(async (req, res) => {
  const { name, items } = req.body || {};
  if (!name || typeof name !== 'string') return res.status(400).json({ message: 'name is required' });
  const id = Date.now().toString() + '-' + randomUUID();
  if (isMongoEnabled()) {
    await MenuModel.create({ _id: id, name, items: Array.isArray(items) ? items : [] });
    return res.status(201).json({ id, name });
  }
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  list.unshift({ id, name, items: Array.isArray(items) ? items : [] });
  await writeJSON(menusFile, list);
  res.status(201).json({ id, name });
}));

router.put('/menus/:id', requireAuth, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, items } = req.body || {};
  if (!id) return res.status(400).json({ message: 'id required' });
  if (isMongoEnabled()) {
    await MenuModel.findByIdAndUpdate(id, { name: name || '', items: Array.isArray(items) ? items : [] }, { upsert: true });
    return res.json({ ok: true });
  }
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  const idx = list.findIndex((m) => m.id === id);
  const next = { id, name: name || '', items: Array.isArray(items) ? items : [] };
  if (idx === -1) list.unshift(next); else list[idx] = next;
  await writeJSON(menusFile, list);
  res.json({ ok: true });
}));

router.delete('/menus/:id', requireAuth, asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: 'id required' });
  if (isMongoEnabled()) {
    await MenuModel.findByIdAndDelete(id);
    return res.json({ ok: true });
  }
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  const next = list.filter((m) => m.id !== id);
  await writeJSON(menusFile, next);
  res.json({ ok: true });
}));

export default router;
