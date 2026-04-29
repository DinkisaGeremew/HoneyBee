const Application = require('../models/Application');

const applyJob = async (req, res) => {
  const exists = await Application.findOne({ job: req.params.jobId, applicant: req.user._id });
  if (exists) return res.status(400).json({ message: 'Already applied' });
  const app = await Application.create({ job: req.params.jobId, applicant: req.user._id, coverLetter: req.body.coverLetter });
  res.status(201).json(app);
};

const getMyApplications = async (req, res) => {
  const apps = await Application.find({ applicant: req.user._id }).populate('job');
  res.json(apps);
};

const getJobApplications = async (req, res) => {
  const apps = await Application.find({ job: req.params.jobId }).populate('applicant', 'name email');
  res.json(apps);
};

const updateStatus = async (req, res) => {
  const app = await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(app);
};

module.exports = { applyJob, getMyApplications, getJobApplications, updateStatus };
