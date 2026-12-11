const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const Admin = require('../models/Admin');

const router = express.Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many attempts. Try again later.' } });

router.post('/login', loginLimit, async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Enter your email and password.' });
  }
  const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return res.status(401).json({ message: 'Invalid email or password.' });
  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, {
    subject: admin.id, algorithm: 'HS256', issuer: 'tours-with-indika', audience: 'tours-with-indika-admin', expiresIn: '1h'
  });
  res.json({ token });
});

module.exports = router;
