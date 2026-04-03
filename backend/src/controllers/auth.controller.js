const { sendOTP, verifyOTP } = require('../services/otp.service');
const prisma = require('../utils/prisma');
const jwt = require('jsonwebtoken');

const sendOtpHandler = async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    await sendOTP(phone);
    
    return res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Send OTP Error:', error);
    return res.status(500).json({ message: 'Failed to send OTP' });
  }
};

const verifyOtpHandler = async (req, res) => {
  try {
    const { phone, otp, role, name } = req.body; // role and name needed if new user

    if (!phone || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required' });
    }

    // Verify OTP
    await verifyOTP(phone, otp);

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { phone },
      include: {
        worker: true,
        employer: true
      }
    });

    let isNewUser = false;

    // If new user, create them (role must be provided)
    if (!user) {
      if (!role) {
        return res.status(400).json({ message: 'Role is required for new users', requireRole: true });
      }

      user = await prisma.user.create({
        data: {
          phone,
          name: name || 'User', // default name if none provided
          role
        }
      });
      
      // Create empty profile based on role to satisfy relations
      if (role === 'WORKER') {
        user.worker = await prisma.workerProfile.create({
          data: {
            userId: user.id,
            city: '',
            state: '',
            experience: 0,
            skills: []
          }
        });
      } else if (role === 'EMPLOYER') {
        user.employer = await prisma.employerProfile.create({
          data: {
            userId: user.id,
            type: 'Individual',
            city: '',
            state: '',
          }
        });
      }
      isNewUser = true;
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'development_secret_key_123',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'OTP verified successfully',
      token,
      user,
      isNewUser
    });

  } catch (error) {
    console.error('Verify OTP Error:', error);
    if (error.message === 'OTP expired or invalid' || error.message === 'Incorrect OTP') {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Failed to verify OTP' });
  }
};

const getMeHandler = async (req, res) => {
  try {
    const { userId } = req.user;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        worker: true,
        employer: true
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Get Me Error:', error);
    return res.status(500).json({ message: 'Failed to fetch user profile' });
  }
};

module.exports = {
  sendOtpHandler,
  verifyOtpHandler,
  getMeHandler
};
