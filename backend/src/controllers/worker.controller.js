// Force Prisma Client reload via nodemon
const prisma = require('../utils/prisma');

const getWorkersHandler = async (req, res) => {
  try {
    const { skill, city, state, experience, verified, minRating } = req.query;

    let whereClause = {
      isAvailable: true
    };

    if (skill) {
      whereClause.skills = {
        has: skill
      };
    }

    if (city) {
      whereClause.city = { contains: city, mode: 'insensitive' };
    }

    if (state) {
      whereClause.state = { contains: state, mode: 'insensitive' };
    }

    if (experience) {
      whereClause.experience = { gte: parseInt(experience) };
    }

    if (verified === 'true') {
      whereClause.verificationStatus = 'VERIFIED';
    }

    const workers = await prisma.workerProfile.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            name: true,
            receivedRatings: true
          }
        }
      }
    });

    let mappedWorkers = workers.map(w => {
      const ratings = w.user.receivedRatings || [];
      const averageRating = ratings.length > 0 
        ? ratings.reduce((acc, curr) => acc + curr.score, 0) / ratings.length 
        : 0;
      
      return {
        ...w,
        averageRating: parseFloat(averageRating.toFixed(1))
      };
    });

    if (minRating) {
      const minR = parseFloat(minRating);
      mappedWorkers = mappedWorkers.filter(w => w.averageRating >= minR);
    }

    return res.status(200).json({ workers: mappedWorkers });
  } catch (error) {
    console.error('Get Workers Error:', error);
    return res.status(500).json({ message: 'Failed to fetch workers' });
  }
};

const getWorkerByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const worker = await prisma.workerProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            phone: true,
            receivedRatings: {
              include: {
                rater: {
                  select: { name: true }
                }
              }
            }
          }
        }
      }
    });

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    return res.status(200).json({ worker });
  } catch (error) {
    console.error('Get Worker By ID Error:', error);
    return res.status(500).json({ message: 'Failed to fetch worker details' });
  }
};

const updateWorkerProfileHandler = async (req, res) => {
  try {
    const { userId } = req.user;
    const { skills, experience, city, state, isAvailable, bio, dailyWage, photoUrl, aadhaarNumber, languages, workTypePref, accommodation, toolsOwned } = req.body;

    // Check if worker profile exists for this user
    let worker = await prisma.workerProfile.findUnique({
      where: { userId }
    });

    const updateData = {};
    if (skills) updateData.skills = skills;
    if (experience !== undefined) updateData.experience = parseInt(experience);
    if (city) updateData.city = city;
    if (state) updateData.state = state;
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable === 'true' || isAvailable === true;
    if (bio !== undefined) updateData.bio = bio;
    if (dailyWage !== undefined) updateData.dailyWage = parseInt(dailyWage);
    if (photoUrl) updateData.photoUrl = photoUrl;
    if (aadhaarNumber) updateData.aadhaarNumber = aadhaarNumber;
    if (languages) updateData.languages = languages;
    if (workTypePref) updateData.workTypePref = workTypePref;
    if (accommodation !== undefined) updateData.accommodation = accommodation === 'true' || accommodation === true;
    if (toolsOwned) updateData.toolsOwned = toolsOwned;

    let updatedProfile;
    if (!worker) {
      updatedProfile = await prisma.workerProfile.create({
        data: {
          userId,
          city: updateData.city || '',
          state: updateData.state || '',
          experience: updateData.experience || 0,
          ...updateData
        }
      });
    } else {
      updatedProfile = await prisma.workerProfile.update({
        where: { userId },
        data: updateData
      });
    }

    return res.status(200).json({ message: 'Profile updated successfully', profile: updatedProfile });
  } catch (error) {
    console.error('Update Worker Profile Error:', error);
    return res.status(500).json({ message: 'Failed to update profile: ' + (error.message || 'Unknown error') });
  }
};

const { getIo } = require('../utils/socket');

const updateWorkerVerificationStatusHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // PENDING, VERIFIED, REJECTED

    const validStatuses = ['PENDING', 'VERIFIED', 'REJECTED', 'UNVERIFIED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    const worker = await prisma.workerProfile.findUnique({
      where: { userId: id }
    });

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    const updatedProfile = await prisma.workerProfile.update({
      where: { userId: id },
      data: { verificationStatus: status }
    });

    // Notify user via Socket
    try {
      const io = getIo();
      io.to(id).emit('verification_status_updated', { status });
    } catch (e) {
      console.log('Socket not initialized or failed to emit');
    }

    return res.status(200).json({ message: `Worker verification status updated to ${status}`, profile: updatedProfile });
  } catch (error) {
    console.error('Update Worker Verification Error:', error);
    return res.status(500).json({ message: 'Failed to update verification status' });
  }
};

module.exports = {
  getWorkersHandler,
  getWorkerByIdHandler,
  updateWorkerProfileHandler,
  updateWorkerVerificationStatusHandler
};
