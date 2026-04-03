// Force Prisma Client reload via nodemon
const prisma = require('../utils/prisma');

const getWorkersHandler = async (req, res) => {
  try {
    const { skill, city, state } = req.query;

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

    return res.status(200).json({ workers });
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

module.exports = {
  getWorkersHandler,
  getWorkerByIdHandler,
  updateWorkerProfileHandler
};
