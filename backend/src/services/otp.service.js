const redisClient = require('../utils/redis');
const https = require('https');

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTP = async (phone) => {
  const otp = generateOTP();
  await redisClient.setEx(`otp:${phone}`, 300, otp);

  const phoneNumber = phone.replace('+91', '');

  const options = {
    method: 'GET',
    hostname: 'www.fast2sms.com',
    path: `/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&message=Your Outkar OTP is ${otp}. Valid for 5 minutes.&language=english&route=q&numbers=${phoneNumber}`,
    headers: { 'cache-control': 'no-cache' }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let rawData = '';
      res.on('data', (chunk) => { rawData += chunk; });
      res.on('end', () => {
        console.log('Fast2SMS raw response:', rawData);
        try {
          const data = JSON.parse(rawData);
          if (data.return === true) {
            console.log(`OTP sent to ${phone}`);
            resolve(true);
          } else {
            reject(new Error(JSON.stringify(data)));
          }
        } catch (e) {
          reject(new Error('Invalid response: ' + rawData));
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
};

const verifyOTP = async (phone, otp) => {
  const storedOtp = await redisClient.get(`otp:${phone}`);
  if (!storedOtp) throw new Error('OTP expired or invalid');
  if (storedOtp !== otp) throw new Error('Incorrect OTP');
  await redisClient.del(`otp:${phone}`);
  return true;
};

module.exports = { sendOTP, verifyOTP };