import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'alumni', 'admin'], required: true },
  headline: { type: String, default: '' },
  location: { type: String, default: '' },
  phone: { type: String, default: '' },
  linkedin: { type: String, default: '' },
  github: { type: String, default: '' },
  portfolio: { type: String, default: '' },
  dept: { type: String, default: '' },
  year: { type: String, default: '' },
  company: { type: String, default: '' },
  jobrole: { type: String, default: '' },
  skills: { type: String, default: '' },
  bio: { type: String, default: '' },
  photo: { type: String, default: '' },
  banner: { type: String, default: '' },
  open: { type: String, default: '' },
  exp: { type: [mongoose.Schema.Types.Mixed], default: [] },
  edu: { type: [mongoose.Schema.Types.Mixed], default: [] },
  certs: { type: [mongoose.Schema.Types.Mixed], default: [] },
  projs: { type: [mongoose.Schema.Types.Mixed], default: [] }
}, { timestamps: true, versionKey: false });

export default mongoose.model('User', userSchema);
