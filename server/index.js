import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { connectDB, isMongoEnabled } from './db.js';
import { MenuModel } from './models/menu.js';
import { TemplateModel } from './models/template.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const dataDir = path.join(__dirname, '..', 'data');
const menusFile = path.join(dataDir, 'menus.json');
const templatesFile = path.join(dataDir, 'templates.json');

async function ensureDataFiles() {
  try { await fs.mkdir(dataDir, { recursive: true }); } catch {}
  try { await fs.access(menusFile); } catch { await fs.writeFile(menusFile, JSON.stringify([],null,2)); }
  try { await fs.access(templatesFile); } catch {
    const defaultTemplates = [{ name: 'default', value: `<li>\n  <a href="{{uri}}">{{text}}</a>\n  {{#if children}}\n    <ul>\n      {{children}}\n    </ul>\n  {{/if}}\n</li>` }];
    await fs.writeFile(templatesFile, JSON.stringify(defaultTemplates,null,2));
  }
}

async function readJSON(file) {
  const txt = await fs.readFile(file, 'utf8');
  return JSON.parse(txt || 'null');
}
async function writeJSON(file, data) {
  await fs.writeFile(file, JSON.stringify(data, null, 2), 'utf8');
}

// try to connect MongoDB if URI provided
await connectDB(process.env.MONGODB_URI);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mongo: isMongoEnabled() });
});

// Templates
app.get('/api/templates', async (req, res) => {
  if (isMongoEnabled()) {
    const list = await TemplateModel.find({}).sort({ name: 1 }).lean();
    return res.json(list.map(t => ({ name: t.name, value: t.value })));
  }
  await ensureDataFiles();
  const templates = await readJSON(templatesFile);
  res.json(templates);
});

app.post('/api/templates/bulk', async (req, res) => {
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
});

app.delete('/api/templates/:name', async (req, res) => {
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
});

// Menus
app.get('/api/menus', async (req, res) => {
  if (isMongoEnabled()) {
    const list = await MenuModel.find({}).sort({ createdAt: -1 }).lean();
    return res.json(list.map(m => ({ id: m._id, name: m.name, items: m.items })));
  }
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  res.json(list);
});

app.get('/api/menus/:id', async (req, res) => {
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
});

app.post('/api/menus', async (req, res) => {
  const { name } = req.body || {};
  if (!name || typeof name !== 'string') return res.status(400).json({ message: 'name is required' });
  const id = Date.now().toString() + '-' + randomUUID();
  if (isMongoEnabled()) {
    await MenuModel.create({ _id: id, name, items: [] });
    return res.status(201).json({ id, name });
  }
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  list.unshift({ id, name, items: [] });
  await writeJSON(menusFile, list);
  res.status(201).json({ id, name });
});

app.put('/api/menus/:id', async (req, res) => {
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
});

app.delete('/api/menus/:id', async (req, res) => {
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
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
