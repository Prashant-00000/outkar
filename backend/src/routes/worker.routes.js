const express = require('express');
const router = express.Router();
const workerController = require('../controllers/worker.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Public route to list workers
router.get('/', workerController.getWorkersHandler);

// Public route to get single worker
router.get('/:id', workerController.getWorkerByIdHandler);

// Protected route to update own profile
router.put('/profile', authMiddleware.verifyToken, workerController.updateWorkerProfileHandler);

// Protected route to update worker verification status
router.put('/:id/verify-status', authMiddleware.verifyToken, workerController.updateWorkerVerificationStatusHandler);

module.exports = router;
