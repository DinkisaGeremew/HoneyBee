const User = require('../models/User');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

['uploads/logos', 'uploads/avatars', 'uploads/resumes'].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/logos/'),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const uploadLogo = multer({
  storage: logoStorage, limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /jpeg|jpg|png|gif|webp/.test(path.extname(file.originalname).toLowerCase())),
}).single('companyLogo');

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/avatars/'),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const uploadAvatar = multer({
  storage: avatarStorage, limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /jpeg|jpg|png|gif|webp/.test(path.extname(file.originalname).toLowerCase())),
}).single('avatar');

const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/resumes/'),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const uploadResume = multer({
  storage: resumeStorage, limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /pdf|doc|docx/.test(path.extname(file.originalname).toLowerCase())),
}).single('resume');

// ── Register ──
const register = async (req, res) => {
  const { name, email, password, role, companyName, industry } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'Email already registered' });
  const companyLogo = req.file ? `/uploads/logos/${req.file.filename}` : '';
  const user = await User.create({ name, email, password, role, companyName: companyName || '', industry: industry || '', companyLogo });
  res.status(201).json({
    _id: user._id, name: user.name, email: user.email, role: user.role,
    companyName: user.companyName, industry: user.industry, companyLogo: user.companyLogo,
    avatar: user.avatar, resume: user.resume, savedJobs: user.savedJobs,
    token: generateToken(user._id),
  });
};

// ── Login ──
const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).populate('savedJobs', '_id');
  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ message: 'Invalid credentials' });
  res.json({
    _id: user._id, name: user.name, email: user.email, role: user.role,
    companyName: user.companyName, industry: user.industry, companyLogo: user.companyLogo,
    avatar: user.avatar, resume: user.resume,
    savedJobs: user.savedJobs.map(j => j._id.toString()),
    token: generateToken(user._id),
  });
};

// ── Get profile ──
const getProfile = async (req, res) => res.json(req.user);

// ── Change password ──
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);
  if (!(await user.matchPassword(currentPassword)))
    return res.status(400).json({ message: 'Current password is incorrect' });
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
};

// ── Update avatar ──
const updateAvatar = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: avatarUrl }, { new: true });
  res.json({ avatar: user.avatar, message: 'Profile picture updated' });
};

// ── Upload resume ──
const updateResume = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const resumeUrl = `/uploads/resumes/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user._id, { resume: resumeUrl }, { new: true });
  res.json({ resume: user.resume, message: 'Resume uploaded successfully' });
};

// ── Save / unsave job ──
const toggleSaveJob = async (req, res) => {
  const user = await User.findById(req.user._id);
  const jobId = req.params.jobId;
  const idx = user.savedJobs.findIndex(id => id.toString() === jobId);
  if (idx === -1) user.savedJobs.push(jobId);
  else user.savedJobs.splice(idx, 1);
  await user.save();
  res.json({ savedJobs: user.savedJobs.map(id => id.toString()) });
};

// ── Get saved jobs ──
const getSavedJobs = async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedJobs');
  res.json(user.savedJobs);
};

// ── Update profile ──
const updateProfile = async (req, res) => {
  const { headline, phone, about } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { headline, phone, about }, { new: true });
  res.json({ headline: user.headline, phone: user.phone, about: user.about, message: 'Profile updated' });
};

module.exports = {
  register, login, getProfile, changePassword,
  updateAvatar, uploadLogo, uploadAvatar,
  uploadResume, updateResume,
  toggleSaveJob, getSavedJobs, updateProfile,
};
