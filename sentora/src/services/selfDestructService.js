// Self-Destruct Mode - Auto-delete entries after N days
const path = require('path');
const fs = require('fs');
const cron = require('node-cron');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'entries.json');

function readDb() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

function writeDb(entries) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2), 'utf8');
}

function checkAndDeleteExpired() {
  const entries = readDb();
  const now = new Date();
  let deleted = 0;
  
  const remaining = entries.filter(entry => {
    if (!entry.metadata?.selfDestructDays) {
      return true; 
    }
    
    const entryDate = new Date(entry.createdAt);
    const daysSinceCreation = (now - entryDate) / (1000 * 60 * 60 * 24);
    
    if (daysSinceCreation >= entry.metadata.selfDestructDays) {
      deleted++;
      return false; 
    }
    
    return true; 
  });
  
  if (deleted > 0) {
    writeDb(remaining);
    console.log(`Self-destruct: Deleted ${deleted} expired entries`);
  }
  
  return deleted;
}


cron.schedule('0 * * * *', () => {
  checkAndDeleteExpired();
});

exports.checkAndDeleteExpired = checkAndDeleteExpired;
exports.enableSelfDestruct = (entryId, days) => {
  const entries = readDb();
  const entry = entries.find(e => e.id === entryId);
  if (entry) {
    if (!entry.metadata) entry.metadata = {};
    entry.metadata.selfDestructDays = days;
    entry.metadata.selfDestructEnabled = true;
    writeDb(entries);
    return true;
  }
  return false;
};


