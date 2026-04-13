const prisma = require('../utils/prisma');
const { getIo } = require('../utils/socket');

const applyForJobHandler = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { userId, role } = req.user;

    if (role !== 'WORKER') {
      return res.status(403).json({ message: 'Only workers can apply for jobs' });
    }

    const worker = await prisma.workerProfile.findUnique({ where: { userId } });
    if (!worker) return res.status(404).json({ message: 'Worker profile not found' });

    // Check if already applied
    const existingApp = await prisma.jobApplication.findFirst({
      where: {
        jobId,
        workerId: worker.id
      }
    });

    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobId,
        workerId: worker.id,
      },
      include: {
        job: {
          include: {
            employer: true
          }
        }
      }
    });

    // Emitting notification to Employer
    try {
      const io = getIo();
      io.to(application.job.employer.userId).emit('new_job_request', { 
        jobId: application.jobId, 
        message: 'New worker applied to your job' 
      });
    } catch (e) {
      console.log('Socket not initialized or failed to emit');
    }

    return res.status(201).json({ message: 'Applied successfully', application });
  } catch (error) {
    console.error('Apply for Job Error:', error);
    return res.status(500).json({ message: 'Failed to apply for job' });
  }
};

const getMyApplicationsHandler = async (req, res) => {
  try {
    const { userId, role } = req.user;
    if (role !== 'WORKER') return res.status(403).json({ message: 'Forbidden' });

    const worker = await prisma.workerProfile.findUnique({ where: { userId } });

    const applications = await prisma.jobApplication.findMany({
      where: { workerId: worker.id },
      include: {
        job: {
          include: {
            employer: { select: { companyName: true, type: true } }
          }
        }
      },
      orderBy: { appliedAt: 'desc' }
    });

    return res.status(200).json({ applications });
  } catch (error) {
    console.error('Get My Applications Error:', error);
    return res.status(500).json({ message: 'Failed to fetch applications' });
  }
};

const getJobApplicantsHandler = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { userId, role } = req.user;

    if (role !== 'EMPLOYER') return res.status(403).json({ message: 'Forbidden' });

    const employer = await prisma.employerProfile.findUnique({ where: { userId } });
    const job = await prisma.job.findUnique({ where: { id: jobId } });

    if (!job || job.employerId !== employer.id) {
      return res.status(403).json({ message: 'You do not own this job' });
    }

    const applications = await prisma.jobApplication.findMany({
      where: { jobId },
      include: {
        worker: {
          include: {
            user: { select: { name: true, phone: true } }
          }
        }
      },
      orderBy: { appliedAt: 'desc' }
    });

    return res.status(200).json({ applications });
  } catch (error) {
    console.error('Get Job Applicants Error:', error);
    return res.status(500).json({ message: 'Failed to fetch applicants' });
  }
};

const updateApplicationStatusHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { userId, role } = req.user;

    if (role !== 'EMPLOYER') return res.status(403).json({ message: 'Forbidden' });

    if (!['PENDING', 'SHORTLISTED', 'HIRED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const employer = await prisma.employerProfile.findUnique({ where: { userId } });
    
    // Verify employer owns the job of this application
    const application = await prisma.jobApplication.findUnique({
      where: { id },
      include: { job: true, worker: true }
    });

    if (!application || application.job.employerId !== employer.id) {
      return res.status(403).json({ message: 'You do not have permission to update this application' });
    }

    const updatedApplication = await prisma.jobApplication.update({
      where: { id },
      data: { status }
    });

    // Emit notification to worker
    try {
      const io = getIo();
      io.to(application.worker.userId).emit('application_status_changed', { 
        jobId: application.jobId, 
        status, 
        message: `Your application status was updated to ${status}` 
      });
    } catch (e) {
      console.log('Socket not initialized or failed to emit');
    }

    return res.status(200).json({ message: 'Application status updated', application: updatedApplication });
  } catch (error) {
    console.error('Update Application Status Error:', error);
    return res.status(500).json({ message: 'Failed to update application status' });
  }
};

module.exports = {
  applyForJobHandler,
  getMyApplicationsHandler,
  getJobApplicantsHandler,
  updateApplicationStatusHandler
};
