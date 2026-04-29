const router = require('express').Router();
const { getJobs, getJob, createJob, createJobsBulk, updateJob, deleteJob, toggleJobFlag, saveApplicantNote } = require('../controllers/jobController');
const { protect, companyOrAdmin } = require('../middleware/authMiddleware');

router.get('/',    getJobs);
router.get('/:id', getJob);
router.post('/',   protect, companyOrAdmin, createJob);
router.post('/bulk', protect, companyOrAdmin, createJobsBulk);
router.put('/:id', protect, companyOrAdmin, updateJob);
router.delete('/:id', protect, companyOrAdmin, deleteJob);
router.put('/:id/flag/:flag', protect, toggleJobFlag);
router.put('/:jobId/notes/:applicantId', protect, companyOrAdmin, saveApplicantNote);

module.exports = router;
