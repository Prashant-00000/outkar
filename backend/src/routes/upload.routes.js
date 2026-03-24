const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const authMiddleware = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.post('/photo', authMiddleware.verifyToken, upload.single('photo'), uploadController.uploadPhotoHandler);

module.exports = router;
