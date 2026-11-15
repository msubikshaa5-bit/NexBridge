import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const publicUser = (user) => ({
  id: user._id.toString(), name: user.name, email: user.email, role: user.role,
  headline: user.headline, location: user.location, phone: user.phone,
  linkedin: user.linkedin, github: user.github, portfolio: user.portfolio,
  dept: user.dept, year: user.year, company: user.company, jobrole: user.jobrole,
  skills: user.skills, bio: user.bio, photo: user.photo, banner: user.banner,
  open: user.open, exp: user.exp, edu: user.edu, certs: user.certs, projs: user.projs
});
const makeToken = (user) => jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

export async function register(req, res) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Enter your full name (at least 2 characters)' });
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (!['student', 'alumni'].includes(role)) return res.status(400).json({ message: 'Choose Student or Alumni. Admin accounts are created separately.' });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists' });
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword, role });
    return res.status(201).json({ message: 'Account created successfully', token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
    console.error('Register error:', error.message);
    return res.status(500).json({ message: 'Unable to create account' });
  }
}

export async function login(req, res) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Incorrect email or password' });
    if (role && user.role !== role) return res.status(403).json({ message: `This account is registered as ${user.role}` });
    return res.json({ message: 'Login successful', token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ message: 'Unable to log in' });
  }
}

export async function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}
