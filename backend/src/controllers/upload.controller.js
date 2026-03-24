const { uploadImage } = require('../services/cloudinary.service');
const prisma = require('../utils/prisma');

const uploadPhotoHandler = async (req, res) => {
  try {
    const { userId, role } = req.user;

    if (!req.file) {
      if (req.fileValidationError) {
        return res.status(400).json({ message: req.fileValidationError });
      }
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Upload to Cloudinary
    const result = await uploadImage(req.file.buffer, `labour_chowk/${userId}`);

    // Update profile with photo URL
    if (role === 'WORKER') {
      await prisma.workerProfile.update({
        where: { userId },
        data: { photoUrl: result.secure_url }
      });
    } else if (role === 'EMPLOYER') {
      await prisma.employerProfile.update({
        where: { userId },
        data: { logoUrl: result.secure_url }
      });
    }

    return res.status(200).json({ 
      message: 'Photo uploaded successfully', 
      url: result.secure_url 
    });

  } catch (error) {
    console.error('Upload Photo Error:', error);
    return res.status(500).json({ message: 'Failed to upload photo' });
  }
};

module.exports = {
  uploadPhotoHandler
};
