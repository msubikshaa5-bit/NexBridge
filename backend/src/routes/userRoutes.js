import { Router } from 'express';
import mongoose from 'mongoose';
import { allowRoles, protect } from '../middleware/auth.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import User from '../models/User.js';

const router = Router();

router.get('/students', protect, allowRoles('alumni'), async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('_id name headline dept year skills bio photo')
      .sort({ name: 1 })
      .lean();
    const requests = await ConnectionRequest.find({
      fromUser: req.user._id,
      toUser: { $in: students.map((student) => student._id) }
    }).select('toUser status').lean();
    const statusByStudent = new Map(requests.map((request) => [request.toUser.toString(), request.status]));

    return res.json({
      students: students.map((student) => ({
        id: student._id.toString(),
        name: student.name,
        headline: student.headline,
        dept: student.dept,
        year: student.year,
        skills: student.skills,
        bio: student.bio,
        photo: student.photo,
        connectionStatus: statusByStudent.get(student._id.toString()) || null
      }))
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/alumni', protect, allowRoles('student'), async (req, res, next) => {
  try {
    const alumni = await User.find({ role: 'alumni' })
      .select('_id name headline location dept year company jobrole skills bio photo')
      .sort({ name: 1 })
      .lean();
    return res.json({
      alumni: alumni.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        headline: user.headline,
        location: user.location,
        dept: user.dept,
        year: user.year,
        company: user.company,
        jobrole: user.jobrole,
        skills: user.skills,
        bio: user.bio,
        photo: user.photo
      }))
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/students/:studentId/connect', protect, allowRoles('alumni'), async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.studentId)) {
    return res.status(400).json({ message: 'Invalid student ID' });
  }

  try {
    const student = await User.findOne({ _id: req.params.studentId, role: 'student' }).select('_id').lean();
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const connectionRequest = await ConnectionRequest.findOneAndUpdate(
      { fromUser: req.user._id, toUser: student._id },
      { $setOnInsert: { fromUser: req.user._id, toUser: student._id, status: 'pending' } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.json({
      message: 'Connection request sent',
      request: {
        id: connectionRequest._id.toString(),
        studentId: student._id.toString(),
        status: connectionRequest.status
      }
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
