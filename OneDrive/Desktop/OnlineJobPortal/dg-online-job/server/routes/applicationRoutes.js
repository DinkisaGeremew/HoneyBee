const router = require('express').Router();
const { applyJob, getMyApplications, getJobApplications, updateStatus } = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/:jobId', protect, applyJob);
router.get('/my', protect, getMyApplications);
router.get('/job/:jobId', protect, getJobApplications);
router.put('/:id/status', protect, updateStatus);

module.exports = router;
