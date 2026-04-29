const Job = require('../models/Job');

const deactivateExpired = async () => {
  await Job.updateMany({ deadline: { $lt: new Date() }, isActive: true }, { $set: { isActive: false } });
};

const getJobs = async (req, res) => {
  await deactivateExpired();
  const { search, category, type, location } = req.query;
  const filter = { isActive: true, isDraft: false };
  if (search) filter.title = { $regex: search, $options: 'i' };
  if (category) filter.category = category;
  if (type) filter.type = type;
  if (location) filter.location = { $regex: location, $options: 'i' };
  const jobs = await Job.find(filter).populate('postedBy', 'name email companyLogo isVerified').sort({ isFeatured: -1, isUrgent: -1, createdAt: -1 });
  res.json(jobs);
};

const getJob = async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
    .populate('postedBy', 'name email companyLogo isVerified about companyName');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
};

const createJob = async (req, res) => {
  const job = await Job.create({ ...req.body, postedBy: req.user._id });
  res.status(201).json(job);
};

const createJobsBulk = async (req, res) => {
  const jobs = req.body.jobs;
  if (!Array.isArray(jobs) || jobs.length === 0)
    return res.status(400).json({ message: 'No jobs provided' });
  const created = await Job.insertMany(jobs.map(j => ({ ...j, postedBy: req.user._id })));
  res.status(201).json(created);
};

const updateJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' });
  Object.assign(job, req.body);
  await job.save();
  res.json(job);
};

const deleteJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  await job.deleteOne();
  res.json({ message: 'Job deleted' });
};

// Toggle featured/urgent (admin only)
const toggleJobFlag = async (req, res) => {
  const { flag } = req.params; // 'isFeatured' or 'isUrgent'
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  job[flag] = !job[flag];
  await job.save();
  res.json(job);
};

// Save/unsave applicant note
const saveApplicantNote = async (req, res) => {
  const { jobId, applicantId } = req.params;
  const { note, starred } = req.body;
  const job = await Job.findById(jobId);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  const existing = job.applicantNotes.find(n => n.applicantId.toString() === applicantId);
  if (existing) {
    if (note !== undefined) existing.note = note;
    if (starred !== undefined) existing.starred = starred;
  } else {
    job.applicantNotes.push({ applicantId, note: note || '', starred: starred || false });
  }
  await job.save();
  res.json({ message: 'Note saved' });
};

module.exports = { getJobs, getJob, createJob, createJobsBulk, updateJob, deleteJob, toggleJobFlag, saveApplicantNote };
