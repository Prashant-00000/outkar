const prisma = require('../utils/prisma');

const submitRatingHandler = async (req, res) => {
  try {
    const { userId: raterId } = req.user;
    const { rateeId, score, review } = req.body;

    if (!rateeId || !score) {
      return res.status(400).json({ message: 'Ratee ID and score are required' });
    }

    if (score < 1 || score > 5) {
      return res.status(400).json({ message: 'Score must be between 1 and 5' });
    }

    if (raterId === rateeId) {
      return res.status(400).json({ message: 'You cannot rate yourself' });
    }

    // Check if user has already rated
    const existingRating = await prisma.rating.findFirst({
      where: {
        raterId,
        rateeId
      }
    });

    let rating;
    if (existingRating) {
      rating = await prisma.rating.update({
        where: { id: existingRating.id },
        data: { score: parseInt(score), review }
      });
    } else {
      rating = await prisma.rating.create({
        data: {
          raterId,
          rateeId,
          score: parseInt(score),
          review
        }
      });
    }

    return res.status(200).json({ message: 'Rating submitted successfully', rating });
  } catch (error) {
    console.error('Submit Rating Error:', error);
    return res.status(500).json({ message: 'Failed to submit rating' });
  }
};

const getUserRatingsHandler = async (req, res) => {
  try {
    const { userId } = req.params;

    const ratings = await prisma.rating.findMany({
      where: { rateeId: userId },
      include: {
        rater: {
          select: { name: true, role: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const averageRating = ratings.length > 0 
      ? ratings.reduce((acc, curr) => acc + curr.score, 0) / ratings.length 
      : 0;

    return res.status(200).json({ ratings, averageRating: averageRating.toFixed(1) });
  } catch (error) {
    console.error('Get User Ratings Error:', error);
    return res.status(500).json({ message: 'Failed to fetch ratings' });
  }
};

module.exports = {
  submitRatingHandler,
  getUserRatingsHandler
};
