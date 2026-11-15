import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';

try {
  if (!process.env.MONGODB_URI || !process.env.ADMIN_NAME || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error('Set MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env first');
  }
  if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters');
  await mongoose.connect(process.env.MONGODB_URI);
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const exists = await User.exists({ email });
  if (exists) throw new Error('An account with ADMIN_EMAIL already exists');
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  await User.create({ name: process.env.ADMIN_NAME, email, password, role: 'admin' });
  console.log(`Admin account created: ${email}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
