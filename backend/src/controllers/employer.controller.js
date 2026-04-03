const prisma = require('../utils/prisma');

const getEmployerByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const employer = await prisma.employerProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            phone: true,
          }
        },
        jobs: {
          include: {
            _count: {
              select: { applications: true }
            }
          }
        }
      }
    });

    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    return res.status(200).json({ employer });
  } catch (error) {
    console.error('Get Employer By ID Error:', error);
    return res.status(500).json({ message: 'Failed to fetch employer details' });
  }
};

const updateEmployerProfileHandler = async (req, res) => {
  try {
    const { userId } = req.user;
    const { companyName, type, city, state, logoUrl, gstNumber, panNumber, industry, companySize } = req.body;

    let employer = await prisma.employerProfile.findUnique({
      where: { userId }
    });

    const updateData = {};
    if (companyName !== undefined) updateData.companyName = companyName;
    if (type) updateData.type = type;
    if (city) updateData.city = city;
    if (state) updateData.state = state;
    if (logoUrl) updateData.logoUrl = logoUrl;
    if (gstNumber) updateData.gstNumber = gstNumber;
    if (panNumber) updateData.panNumber = panNumber;
    if (industry) updateData.industry = industry;
    if (companySize) updateData.companySize = companySize;

    let updatedProfile;
    if (!employer) {
      updatedProfile = await prisma.employerProfile.create({
        data: {
          userId,
          type: updateData.type || 'Individual',
          city: updateData.city || '',
          state: updateData.state || '',
          ...updateData
        }
      });
    } else {
      updatedProfile = await prisma.employerProfile.update({
        where: { userId },
        data: updateData
      });
    }

    return res.status(200).json({ message: 'Profile updated successfully', profile: updatedProfile });
  } catch (error) {
    console.error('Update Employer Profile Error:', error);
    return res.status(500).json({ message: 'Failed to update profile' });
  }
};

module.exports = {
  getEmployerByIdHandler,
  updateEmployerProfileHandler
};
