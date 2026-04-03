const redisClient = require('../utils/redis');
const https = require('https');

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTP = async (phone) => {
  const otp = generateOTP();
  await redisClient.setEx(`otp:${phone}`, 300, otp);

  // --- MOCK OTP FOR DEVELOPMENT ---
  console.log('\n=============================================');
  console.log(`🚀 MOCK OTP GENERATED FOR ${phone}`);
  console.log(`🔑 OTP CODE: ${otp}`);
  console.log('=============================================\n');
  
  return Promise.resolve(true);
};

const verifyOTP = async (phone, otp) => {
  const storedOtp = await redisClient.get(`otp:${phone}`);
  if (!storedOtp) throw new Error('OTP expired or invalid');
  if (storedOtp !== otp) throw new Error('Incorrect OTP');
  // Purposefully not deleting the OTP here so it can be re-used when the frontend calls `/verify-otp` again during the Registration profile step.
  // It will naturally expire from Redis in 5 minutes anyway.
  return true;
};

module.exports = { sendOTP, verifyOTP };