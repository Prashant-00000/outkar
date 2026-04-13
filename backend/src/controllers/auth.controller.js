const prisma = require('../utils/prisma');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const registerHandler = async (req, res) => {
  try {
    const { name, email, phone, address, password, role, jobType, experience, availability } = req.body;

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({ message: 'Name, email, phone, password, and role are required' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email or phone already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        address: address || null,
        role
      }
    });

    // Create Profile depending on role
    if (role === 'WORKER') {
      await prisma.workerProfile.create({
        data: {
          userId: user.id,
          city: address || '',
          state: '',
          experience: experience ? parseInt(experience) : 0,
          skills: jobType ? [jobType] : [],
          isAvailable: availability === undefined ? true : availability
        }
      });
    } else if (role === 'EMPLOYER') {
      await prisma.employerProfile.create({
        data: {
          userId: user.id,
          type: 'Individual',
          city: address || '',
          state: '',
        }
      });
    }

    // Fetch the newly created user with profile to return
    const userWithProfile = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        worker: true,
        employer: true
      }
    });

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'development_secret_key_123',
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: userWithProfile
    });

  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ message: error.message || 'Failed to create account', internal: true });
  }
};

const loginHandler = async (req, res) => {
  try {
    const { identifier, password } = req.body; // identifier can be email or phone

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/Phone and password are required' });
    }

    // Find User
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { phone: identifier }
        ]
      },
      include: {
        worker: true,
        employer: true
      }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'development_secret_key_123',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Logged in successfully',
      token,
      user
    });

  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: 'Failed to log in' });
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

    // Don't send password back
    const { password, ...userWithoutPassword } = user;

    return res.status(200).json({ user: userWithoutPassword });
  } catch (error) {
    console.error('Get Me Error:', error);
    return res.status(500).json({ message: 'Failed to fetch user profile' });
  }
};

module.exports = {
  registerHandler,
  loginHandler,
  getMeHandler
};
