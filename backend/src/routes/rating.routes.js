const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/rating.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/', authMiddleware.verifyToken, ratingController.submitRatingHandler);
router.get('/user/:userId', ratingController.getUserRatingsHandler);

module.exports = router;
