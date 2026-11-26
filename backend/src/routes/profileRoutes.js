import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
const router = Router();
const editable = ['name', 'headline', 'location', 'phone', 'linkedin', 'github', 'portfolio', 'dept', 'year', 'company', 'jobrole', 'skills', 'bio', 'photo', 'banner', 'open', 'exp', 'edu', 'certs', 'projs'];

router.get('/', protect, (req, res) => res.json({ user: req.user }));

router.put('/', protect, async (req, res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'A profile update object is required' });
  }
  const updates = Object.fromEntries(editable
    .filter((key) => Object.hasOwn(req.body, key))
    .map((key) => [key, req.body[key]]));

  try {
    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: 'Account no longer exists' });
    return res.json({ message: 'Profile updated', user });
  } catch (error) {
    return next(error);
  }
});

export default router;
