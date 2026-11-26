import { Router } from 'express';
import mongoose from 'mongoose';
import { allowRoles, protect } from '../middleware/auth.js';
import MentorshipRequest from '../models/MentorshipRequest.js';
import User from '../models/User.js';

const router = Router();

router.post('/request', protect, allowRoles('student'), async (req, res, next) => {
  const { alumniId } = req.body || {};
  if (!mongoose.isValidObjectId(alumniId)) {
    return res.status(400).json({ message: 'A valid alumni ID is required' });
  }

  try {
    const alumni = await User.findOne({ _id: alumniId, role: 'alumni' }).select('_id').lean();
    if (!alumni) return res.status(404).json({ message: 'Alumni not found' });

    const rejected = await MentorshipRequest.findOneAndUpdate(
      { studentId: req.user._id, alumniId: alumni._id, status: 'rejected' },
      { $set: { status: 'pending' } },
      { new: true, runValidators: true }
    );
    if (rejected) return res.json({ message: 'Mentorship request sent', request: rejected });

    const request = await MentorshipRequest.findOneAndUpdate(
      { studentId: req.user._id, alumniId: alumni._id },
      { $setOnInsert: { studentId: req.user._id, alumniId: alumni._id, status: 'pending' } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.status(201).json({ message: 'Mentorship request sent', request });
  } catch (error) {
    return next(error);
  }
});

router.get('/student', protect, allowRoles('student'), async (req, res, next) => {
  try {
    const requests = await MentorshipRequest.find({ studentId: req.user._id })
      .select('alumniId status createdAt')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({
      requests: requests.map((request) => ({
        id: request._id.toString(),
        alumniId: request.alumniId.toString(),
        status: request.status,
        createdAt: request.createdAt
      }))
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/alumni/:alumniId', protect, allowRoles('alumni'), async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.alumniId)) {
    return res.status(400).json({ message: 'Invalid alumni ID' });
  }
  if (req.params.alumniId !== req.user._id.toString()) {
    return res.status(403).json({ message: 'You can only view your own mentorship requests' });
  }

  try {
    const requests = await MentorshipRequest.find({ alumniId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('studentId', 'name headline dept year skills photo')
      .lean();
    return res.json({
      requests: requests.map((request) => ({
        id: request._id.toString(),
        studentId: request.studentId ? {
          id: request.studentId._id.toString(),
          name: request.studentId.name,
          headline: request.studentId.headline,
          dept: request.studentId.dept,
          year: request.studentId.year,
          skills: request.studentId.skills,
          photo: request.studentId.photo
        } : null,
        alumniId: request.alumniId.toString(),
        status: request.status,
        createdAt: request.createdAt
      }))
    });
  } catch (error) {
    return next(error);
  }
});

router.put('/status/:requestId', protect, allowRoles('alumni'), async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.requestId)) {
    return res.status(400).json({ message: 'Invalid mentorship request ID' });
  }
  const { status } = req.body || {};
  if (!['accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status must be accepted or rejected' });
  }

  try {
    const request = await MentorshipRequest.findOneAndUpdate(
      { _id: req.params.requestId, alumniId: req.user._id },
      { $set: { status } },
      { new: true, runValidators: true }
    );
    if (!request) return res.status(404).json({ message: 'Mentorship request not found' });
    return res.json({
      message: `Mentorship request ${status}`,
      request: { id: request._id.toString(), status: request.status }
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
