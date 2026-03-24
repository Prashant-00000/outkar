const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/send-otp', authController.sendOtpHandler);
router.post('/verify-otp', authController.verifyOtpHandler);
router.get('/me', authMiddleware.verifyToken, authController.getMeHandler);

module.exports = router;
