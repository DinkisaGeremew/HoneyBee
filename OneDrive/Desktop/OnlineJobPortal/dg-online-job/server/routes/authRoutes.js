const router = require('express').Router();
const {
  register, login, getProfile, changePassword,
  updateAvatar, uploadLogo, uploadAvatar,
  uploadResume, updateResume,
  toggleSaveJob, getSavedJobs, updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register',        uploadLogo, register);
router.post('/login',           login);
router.get('/profile',          protect, getProfile);
router.put('/change-password',  protect, changePassword);
router.put('/avatar',           protect, uploadAvatar, updateAvatar);
router.put('/resume',           protect, uploadResume, updateResume);
router.put('/profile',          protect, updateProfile);
router.post('/save-job/:jobId', protect, toggleSaveJob);
router.get('/saved-jobs',       protect, getSavedJobs);

module.exports = router;
