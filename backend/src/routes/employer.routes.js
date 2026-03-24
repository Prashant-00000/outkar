const express = require('express');
const router = express.Router();
const employerController = require('../controllers/employer.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Public route to get employer
router.get('/:id', employerController.getEmployerByIdHandler);

// Protected route to update own profile
router.put('/profile', authMiddleware.verifyToken, employerController.updateEmployerProfileHandler);

module.exports = router;
