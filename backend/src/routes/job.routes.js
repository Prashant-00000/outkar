const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Public routes
router.get('/', jobController.getJobsHandler);
router.get('/:id', jobController.getJobByIdHandler);

// Protected routes (Employer only)
router.get('/employer/my-jobs', authMiddleware.verifyToken, jobController.getMyJobsHandler);
router.post('/', authMiddleware.verifyToken, jobController.createJobHandler);
router.put('/:id', authMiddleware.verifyToken, jobController.updateJobHandler);
router.delete('/:id', authMiddleware.verifyToken, jobController.deleteJobHandler);

module.exports = router;
