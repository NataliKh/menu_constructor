import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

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

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// Templates
app.get('/api/templates', async (req, res) => {
  await ensureDataFiles();
  const templates = await readJSON(templatesFile);
  res.json(templates);
});

app.post('/api/templates/bulk', async (req, res) => {
  const { templates } = req.body || {};
  if (!Array.isArray(templates)) return res.status(400).json({ message: 'templates must be an array' });
  await ensureDataFiles();
  await writeJSON(templatesFile, templates);
  res.json({ ok: true });
});

// Menus
app.get('/api/menus', async (req, res) => {
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  res.json(list);
});

app.get('/api/menus/:id', async (req, res) => {
  const { id } = req.params;
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  const found = list.find((m) => m.id === id);
  if (!found) return res.status(404).json({ message: 'not found' });
  res.json(found);
});

app.post('/api/menus', async (req, res) => {
  const { name } = req.body || {};
  if (!name || typeof name !== 'string') return res.status(400).json({ message: 'name is required' });
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  const id = Date.now().toString() + '-' + randomUUID();
  list.unshift({ id, name, items: [] });
  await writeJSON(menusFile, list);
  res.status(201).json({ id, name });
});

app.put('/api/menus/:id', async (req, res) => {
  const { id } = req.params;
  const { name, items } = req.body || {};
  if (!id) return res.status(400).json({ message: 'id required' });
  await ensureDataFiles();
  const list = await readJSON(menusFile);
  const idx = list.findIndex((m) => m.id === id);
  const next = { id, name: name || '', items: Array.isArray(items) ? items : [] };
  if (idx === -1) list.unshift(next); else list[idx] = next;
  await writeJSON(menusFile, list);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
