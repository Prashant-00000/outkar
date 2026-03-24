const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.get('/', authMiddleware.verifyToken, notificationController.getNotificationsHandler);
router.put('/:id/read', authMiddleware.verifyToken, notificationController.markAsReadHandler);

module.exports = router;
