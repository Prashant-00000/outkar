import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Phone, Lock, User, Briefcase, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP, 3: Role Selection (if new)
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [role, setRole] = useState('WORKER'); // Default role
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/send-otp', { phone: `+91${phone}` });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const verifyOtpAndProceed = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length < 6) {
      setError('Please enter full 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        phone: `+91${phone}`,
        otp: otpValue
      };

      // Try verifying. If fails because new user needs role, catch it.
      const res = await api.post('/auth/verify-otp', payload);
      
      // Success - user exists
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === 'WORKER' ? '/worker/dashboard' : '/employer/dashboard');
      
    } catch (err) {
      if (err.response?.data?.requireRole) {
        // Need to create profile
        setStep(3);
      } else {
        setError(err.response?.data?.message || 'Invalid OTP');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        phone: `+91${phone}`,
        otp: otp.join(''),
        role,
        name
      };

      const res = await api.post('/auth/verify-otp', payload);
      
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === 'WORKER' ? '/worker/dashboard' : '/employer/dashboard');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center bg-surface py-12 px-4 sm:px-6 relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-3xl -z-10 text-primary pointer-events-none"></div>

      <div className="card-industrial w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-display font-bold mb-2">
            {step === 1 && 'Welcome to Outkar'}
            {step === 2 && 'Verify OTP'}
            {step === 3 && 'Complete Profile'}
          </h2>
          <p className="text-stone-500 font-medium">
            {step === 1 && 'Enter your phone number to continue'}
            {step === 2 && `Sent to +91 ${phone}`}
            {step === 3 && 'Just a few more details to get started'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700 text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Step 1: Phone Input */}
        {step === 1 && (
          <form onSubmit={handlePhoneSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-darkBase mb-2">Mobile Number</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l border-y-2 border-l-2 border-darkBase bg-stone-100 text-darkBase font-bold font-display">
                  +91
                </span>
                <input
                  type="tel"
                  className="input-industrial rounded-none rounded-r"
                  placeholder="Enter 10 digit number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  autoFocus
                />
              </div>
            </div>
            
            <button 
              type="submit" 
              className="btn-primary w-full flex justify-center py-4"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Get OTP'}
            </button>
          </form>
        )}

        {/* Step 2: OTP Input */}
        {step === 2 && (
          <form onSubmit={verifyOtpAndProceed} className="space-y-8">
            <div className="flex justify-between gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  className="input-industrial text-center text-xl font-bold py-4 px-0 w-12"
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                />
              ))}
            </div>
            
            <div className="flex flex-col gap-4">
              <button 
                type="submit" 
                className="btn-primary w-full flex justify-center py-4"
                disabled={loading}
              >
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
              
              <button 
                type="button" 
                onClick={() => { setStep(1); setOtp(['', '', '', '', '', '']); }}
                className="text-stone-500 text-sm font-bold hover:text-primary transition-colors text-center"
              >
                Change Phone Number
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Role Selection (Registration) */}
        {step === 3 && (
          <form onSubmit={handleRegisterSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-darkBase mb-2">Full Name</label>
              <input
                type="text"
                className="input-industrial"
                placeholder="Ramesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-darkBase mb-3">I am a...</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole('WORKER')}
                  className={`border-2 p-4 flex flex-col items-center gap-2 transition-all duration-200 ${
                    role === 'WORKER' 
                      ? 'border-primary bg-primary/5 shadow-solid-sm translate-y-1 translate-x-1' 
                      : 'border-stone-200 hover:border-darkBase bg-white'
                  }`}
                >
                  <User size={32} className={role === 'WORKER' ? 'text-primary' : 'text-stone-400'} />
                  <span className={`font-bold font-display ${role === 'WORKER' ? 'text-darkBase' : 'text-stone-500'}`}>
                    Worker
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('EMPLOYER')}
                  className={`border-2 p-4 flex flex-col items-center gap-2 transition-all duration-200 ${
                    role === 'EMPLOYER' 
                      ? 'border-accent bg-accent/5 shadow-solid-sm translate-y-1 translate-x-1' 
                      : 'border-stone-200 hover:border-darkBase bg-white'
                  }`}
                >
                  <Briefcase size={32} className={role === 'EMPLOYER' ? 'text-accent' : 'text-stone-400'} />
                  <span className={`font-bold font-display ${role === 'EMPLOYER' ? 'text-darkBase' : 'text-stone-500'}`}>
                    Employer
                  </span>
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn-primary w-full flex justify-center items-center gap-2 py-4 mt-4"
              disabled={loading}
            >
              {loading ? 'Creating Profile...' : 'Create Profile'}
              {!loading && <ArrowRight size={20} />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
