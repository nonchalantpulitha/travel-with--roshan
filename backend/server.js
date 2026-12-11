require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const connectDB = require('./config/db');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '256kb' }));
app.use(rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (req, res) => res.json({ message: 'Travel with Roshan API is running' }));
app.use('/uploads', express.static(require('path').join(__dirname, 'uploads'), {index:false, dotfiles:'deny', setHeaders: res => res.setHeader('Cross-Origin-Resource-Policy','cross-origin')}));
app.use('/api/uploads', require('./routes/uploads'));
app.use('/api/tours', require('./routes/tours'));
app.use('/api/inquiries', require('./routes/inquiries'));
app.use('/api/admin', require('./routes/admin'));

app.use((req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.status === 400) {
    return res.status(400).json({ message: 'Invalid or missing request fields.' });
  }
  if (err.status === 413) return res.status(413).json({ message: 'Request too large.' });
  console.error(err.name || 'Server error');
  res.status(500).json({ message: 'Server error. Please try again.' });
});

async function start() {
  const secret = process.env.JWT_SECRET || '';
  if (secret.length < 32 || secret.includes('REPLACE_')) throw new Error('Set a random JWT_SECRET (at least 32 characters).');
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
}

start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
