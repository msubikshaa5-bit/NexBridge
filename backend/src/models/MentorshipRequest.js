import mongoose from 'mongoose';

const mentorshipRequestSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  alumniId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending', required: true }
}, { timestamps: true, versionKey: false });

mentorshipRequestSchema.index({ studentId: 1, alumniId: 1 }, { unique: true });

export default mongoose.model('MentorshipRequest', mentorshipRequestSchema);
