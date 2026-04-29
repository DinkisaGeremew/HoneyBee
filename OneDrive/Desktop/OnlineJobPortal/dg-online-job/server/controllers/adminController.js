const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

const getStats = async (req, res) => {
  const [users, jobs, applications] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
  ]);
  res.json({ users, jobs, applications });
};

const getAllUsers = async (req, res) => {
  const users = await User.find().select('-password').sort('-createdAt');
  res.json(users);
};

const deleteUser = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
};

const getAllJobs = async (req, res) => {
  const jobs = await Job.find().populate('postedBy', 'name email').sort('-createdAt');
  res.json(jobs);
};

module.exports = { getStats, getAllUsers, deleteUser, getAllJobs };
