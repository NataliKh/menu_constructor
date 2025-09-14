import { Router } from 'express';
import { isMongoEnabled } from '../db.js';
import { TemplateModel } from '../models/template.js';
import { requireAuth, requireRole } from '../auth.js';
import { asyncHandler } from '../middlewares/error.js';
import { ensureDataFiles, readJSON, writeJSON, templatesFile } from '../storage/files.js';

const router = Router();

router.get('/templates', asyncHandler(async (req, res) => {
  if (isMongoEnabled()) {
    const list = await TemplateModel.find({}).sort({ name: 1 }).lean();
    return res.json(list.map(t => ({ name: t.name, value: t.value })));
  }
  await ensureDataFiles();
  const templates = await readJSON(templatesFile);
  res.json(templates);
}));

router.post('/templates/bulk', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const { templates } = req.body || {};
  if (!Array.isArray(templates)) return res.status(400).json({ message: 'templates must be an array' });
  if (isMongoEnabled()) {
    await TemplateModel.deleteMany({});
    if (templates.length) await TemplateModel.insertMany(templates);
    return res.json({ ok: true });
  }
  await ensureDataFiles();
  await writeJSON(templatesFile, templates);
  res.json({ ok: true });
}));

router.delete('/templates/:name', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const { name } = req.params;
  if (!name) return res.status(400).json({ message: 'name required' });
  if (isMongoEnabled()) {
    await TemplateModel.findOneAndDelete({ name });
    return res.json({ ok: true });
  }
  await ensureDataFiles();
  const list = await readJSON(templatesFile);
  const next = list.filter((t) => t.name !== name);
  await writeJSON(templatesFile, next);
  res.json({ ok: true });
}));

export default router;

