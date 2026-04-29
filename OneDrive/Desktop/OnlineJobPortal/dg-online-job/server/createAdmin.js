require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: 'admin@dgjobs.com' });
  if (existing) {
    console.log('Admin already exists:', existing.email);
    process.exit(0);
  }

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@dgjobs.com',
    password: 'admin123',
    role: 'admin',
  });

  console.log('Admin created:', admin.email);
  process.exit(0);
}

createAdmin().catch(err => { console.error(err); process.exit(1); });
