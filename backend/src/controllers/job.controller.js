const prisma = require('../utils/prisma');

const createJobHandler = async (req, res) => {
  try {
    const { userId, role } = req.user;
    
    if (role !== 'EMPLOYER') {
      return res.status(403).json({ message: 'Only employers can post jobs' });
    }

    const { title, description, skillNeeded, city, state, wage, duration, workersNeeded, requiredTools, accommodation } = req.body;

    const employer = await prisma.employerProfile.findUnique({ where: { userId } });
    
    if (!employer) {
      return res.status(404).json({ message: 'Employer profile not found' });
    }

    const newJob = await prisma.job.create({
      data: {
        employerId: employer.id,
        title,
        description,
        skillNeeded,
        city,
        state,
        wage: parseInt(wage),
        duration: duration || 'Not specified',
        workersNeeded: parseInt(workersNeeded) || 1,
        requiredTools: requiredTools || [],
        accommodation: accommodation || false
      }
    });

    return res.status(201).json({ message: 'Job created successfully', job: newJob });
  } catch (error) {
    console.error('Create Job Error:', error);
    return res.status(500).json({ message: 'Failed to create job' });
  }
};

const getJobsHandler = async (req, res) => {
  try {
    const { skill, city, minWage } = req.query;

    let whereClause = {
      status: 'OPEN'
    };

    if (skill) {
      whereClause.skillNeeded = { contains: skill, mode: 'insensitive' };
    }
    if (city) {
      whereClause.city = { contains: city, mode: 'insensitive' };
    }
    if (minWage) {
      whereClause.wage = { gte: parseInt(minWage) };
    }

    const jobs = await prisma.job.findMany({
      where: whereClause,
      include: {
        employer: {
          select: {
            companyName: true,
            logoUrl: true,
            type: true
          }
        },
        _count: {
          select: { applications: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({ jobs });
  } catch (error) {
    console.error('Get Jobs Error:', error);
    return res.status(500).json({ message: 'Failed to get jobs' });
  }
};

const getJobByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        employer: {
          include: {
            user: { select: { name: true, phone: true } }
          }
        }
      }
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    return res.status(200).json({ job });
  } catch (error) {
    console.error('Get Job By ID Error:', error);
    return res.status(500).json({ message: 'Failed to fetch job details' });
  }
};

const updateJobHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.user;
    
    if (role !== 'EMPLOYER') return res.status(403).json({ message: 'Forbidden' });

    const employer = await prisma.employerProfile.findUnique({ where: { userId } });
    
    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employerId !== employer.id) return res.status(403).json({ message: 'You do not own this job' });

    const { status, title, description, wage, workersNeeded } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (wage) updateData.wage = parseInt(wage);
    if (workersNeeded) updateData.workersNeeded = parseInt(workersNeeded);

    const updatedJob = await prisma.job.update({
      where: { id },
      data: updateData
    });

    return res.status(200).json({ message: 'Job updated successfully', job: updatedJob });
  } catch (error) {
    console.error('Update Job Error:', error);
    return res.status(500).json({ message: 'Failed to update job' });
  }
};

const deleteJobHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.user;
    
    if (role !== 'EMPLOYER') return res.status(403).json({ message: 'Forbidden' });

    const employer = await prisma.employerProfile.findUnique({ where: { userId } });
    const job = await prisma.job.findUnique({ where: { id } });
    
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employerId !== employer.id) return res.status(403).json({ message: 'You do not own this job' });

    await prisma.job.delete({ where: { id } });

    return res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete Job Error:', error);
    return res.status(500).json({ message: 'Failed to delete job' });
  }
};

const getMyJobsHandler = async (req, res) => {
  try {
    const { userId, role } = req.user;
    if (role !== 'EMPLOYER') return res.status(403).json({ message: 'Forbidden' });

    const employer = await prisma.employerProfile.findUnique({ where: { userId } });

    const jobs = await prisma.job.findMany({
      where: { employerId: employer.id },
      include: {
        _count: { select: { applications: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({ jobs });
  } catch (error) {
    console.error('Get My Jobs Error:', error);
    return res.status(500).json({ message: 'Failed to fetch your jobs' });
  }
};

module.exports = {
  createJobHandler,
  getJobsHandler,
  getJobByIdHandler,
  updateJobHandler,
  deleteJobHandler,
  getMyJobsHandler
};
