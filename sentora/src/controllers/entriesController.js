const path = require('path');
const fs = require('fs');
const { nanoid } = require('nanoid');
const { encryptContent, decryptContent } = require('../services/cryptoService');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'entries.json');

function readDb() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

function writeDb(entries) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2), 'utf8');
}

exports.listEntries = (req, res, next) => {
  try {
    const entries = readDb();
    res.json({ entries });
  } catch (err) { next(err); }
};

exports.createEntry = (req, res, next) => {
  try {
    const { encryptedBlobBase64, metadata } = req.body;
    if (!encryptedBlobBase64) {
      return res.status(400).json({ error: 'Missing encryptedBlobBase64' });
    }
    const entries = readDb();
    const id = nanoid();
    const entry = {
      id,
      encryptedBlobBase64,
      metadata: {
        ...metadata,
        language: metadata.language || 'en', // Multi-language support
        selfDestructDays: metadata.selfDestructDays || null,
        selfDestructEnabled: metadata.selfDestructEnabled || false,
        voiceAnalysis: metadata.voiceAnalysis || null
      },
      createdAt: new Date().toISOString()
    };
    entries.unshift(entry);
    writeDb(entries);
    res.status(201).json({ entry });
  } catch (err) { next(err); }
};

exports.getEntry = (req, res, next) => {
  try {
    const entries = readDb();
    const entry = entries.find(e => e.id === req.params.id);
    if (!entry) return res.status(404).json({ error: 'Not found' });
    res.json({ entry });
  } catch (err) { next(err); }
};

exports.deleteEntry = (req, res, next) => {
  try {
    const entries = readDb();
    const nextEntries = entries.filter(e => e.id !== req.params.id);
    if (nextEntries.length === entries.length) {
      return res.status(404).json({ error: 'Not found' });
    }
    writeDb(nextEntries);
    res.json({ ok: true });
  } catch (err) { next(err); }
};


