require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const Tour = require('./models/Tour');

const examples = [
  { title: 'Cultural Heritage Tour', category: 'Culture', duration: 'Custom duration', destinations: 'Sigiriya, Dambulla, Kandy', description: 'Explore ancient heritage, historic temples and Sri Lankan culture.', image: '/images/sigiriya.jpg' },
  { title: 'Wildlife Safari', category: 'Wildlife', duration: 'Custom duration', destinations: 'Yala, Udawalawe', description: 'Discover the wildlife and natural landscapes of Sri Lanka.', image: '/images/wildlife.jpg' },
  { title: 'Hill Country Tour', category: 'Hill Country', duration: 'Custom duration', destinations: 'Ella, Nuwara Eliya', description: 'Enjoy misty mountains, tea country and scenic train journeys.', image: '/images/sigiriya.jpg' }
];

async function seed() {
  await connectDB();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email.includes('@') || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72 || password.startsWith('REPLACE_')) throw new Error('Set an admin email and a unique password (12+ characters, max 72 bytes).');
  if (!(await Admin.findOne({ email }))) {
    await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) });
    console.log('Admin account created.');
  } else console.log('Admin already exists; password unchanged.');
  for (const tour of examples) {
    await Tour.updateOne({ title: tour.title }, { $setOnInsert: tour }, { upsert: true, setDefaultsOnInsert: true, runValidators: true });
  }
  console.log('Example tours ready. Edit them in the dashboard.');
}

seed().catch(err => { console.error('Seed failed:', err.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
