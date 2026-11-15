import { Router } from 'express';
import { protect } from '../middleware/auth.js';
const router = Router();
const editable = ['headline','location','phone','linkedin','github','portfolio','dept','year','company','jobrole','skills','bio','photo','banner','open','exp','edu','certs','projs'];
const routerHandler = (req, res) => {
  if (req.method === 'GET') return res.json({ user: req.user });
  for (const key of editable) if (Object.hasOwn(req.body, key)) req.user[key] = req.body[key];
  return req.user.save().then(user => res.json({ message: 'Profile updated', user }));
};
router.get('/', protect, routerHandler);
router.put('/', protect, routerHandler);
export default router;
