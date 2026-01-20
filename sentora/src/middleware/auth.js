const jwt = require('jsonwebtoken');

module.exports = function requireAuth(req, res, next) {
  try {
    const mustAuth = String(process.env.JWT_REQUIRED || '').toLowerCase() === 'true';
    if (!mustAuth) return next();

    const hdr = req.headers['authorization'] || '';
    const m = hdr.match(/^Bearer\s+(.+)$/i);
    if (!m) return res.status(401).json({ error: 'Missing bearer token' });

    const token = m[1];
    const secret = process.env.JWT_SECRET || process.env.SERVER_ENC_KEY;
    if (!secret) return res.status(500).json({ error: 'JWT secret not configured' });

    const payload = jwt.verify(token, secret);
    req.user = { sub: payload.sub, email: payload.email };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
