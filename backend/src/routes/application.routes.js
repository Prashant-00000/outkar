const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Worker routes
router.post('/:jobId', authMiddleware.verifyToken, applicationController.applyForJobHandler);
router.get('/worker/my-applications', authMiddleware.verifyToken, applicationController.getMyApplicationsHandler);

// Employer routes
router.get('/job/:jobId', authMiddleware.verifyToken, applicationController.getJobApplicantsHandler);
router.put('/:id/status', authMiddleware.verifyToken, applicationController.updateApplicationStatusHandler);

module.exports = router;
