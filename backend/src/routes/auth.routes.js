const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/register', authController.registerHandler);
router.post('/login', authController.loginHandler);
router.get('/me', authMiddleware.verifyToken, authController.getMeHandler);

module.exports = router;
