const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const requireAuth = require('../middleware/auth');

const router = express.Router();

function getSecret() {
  return process.env.JWT_SECRET || process.env.SERVER_ENC_KEY;
}

function isJwtRequired() {
  return String(process.env.JWT_REQUIRED || '').toLowerCase() === 'true';
}

// POST /api/auth/login
// Body: { email, password }
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Missing email or password' });
    }

    const secret = getSecret();
    if (!secret) return res.status(500).json({ error: 'JWT secret not configured' });

    const passHash = process.env.JWT_PASSWORD_HASH || '';
    const passPlain = process.env.JWT_PASSWORD || '';

    if (isJwtRequired()) {
      // When JWT is required, enforce password check
      if (!passHash && !passPlain) {
        return res.status(500).json({ error: 'Server missing JWT_PASSWORD or JWT_PASSWORD_HASH' });
      }
      let ok = false;
      if (passHash) {
        ok = await bcrypt.compare(password, passHash);
      } else if (passPlain) {
        ok = password === passPlain;
      }
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    } else {
      // If JWT not required, still allow issuing tokens for testing
      if (passHash) {
        const ok = await bcrypt.compare(password, passHash);
        if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      } else if (passPlain) {
        if (password !== passPlain) return res.status(401).json({ error: 'Invalid credentials' });
      }
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    const token = jwt.sign({ sub: email, email }, secret, { expiresIn });
    return res.json({ token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: err.message || 'Login failed' });
  }
});

// GET /api/auth/me (requires Authorization: Bearer <token>)
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user || null });
});

module.exports = router;
