import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Briefcase, ArrowRight, ArrowLeft } from 'lucide-react';
import LocationInput from '../components/common/LocationInput';

const RegisterPage = () => {
  const [step, setStep] = useState(1); // 1: Basic, 2: Role, 3: Additional (if Worker)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    role: '',       // 'WORKER' or 'EMPLOYER'
    jobType: '',    // if WORKER
    experience: '', // if WORKER
    availability: true // if WORKER
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setError('');
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.address) {
      setError('Please fill all fields');
      return;
    }
    
    if (formData.phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    setStep(2);
  };

  const selectRole = (role) => {
    setFormData(prev => ({ ...prev, role }));
    if (role === 'EMPLOYER') {
      submitRegistration(role);
    } else {
      setStep(3);
    }
  };

  const submitRegistration = async (finalRole = formData.role) => {
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        role: finalRole
      };
      
      const res = await api.post('/auth/register', payload);
      
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === 'WORKER' ? '/worker/dashboard' : '/employer/dashboard');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      // If error is basic validation, might want to step back
      if (err.response?.status === 400 && !finalRole) {
         setStep(1);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStep3Submit = (e) => {
    e.preventDefault();
    if (!formData.jobType) {
      setError('Please select a job type');
      return;
    }
    submitRegistration();
  }

  // Common professions for dropdown
  const commonJobs = [
    "Plumber", "Electrician", "Carpenter", "Mason", "Painter", 
    "House Cleaning", "Security Guard", "Driver", "Helper", "Other"
  ];

  return (
    <div className="flex-grow flex items-center justify-center bg-surface py-12 px-4 sm:px-6 relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-3xl -z-10 text-primary pointer-events-none"></div>

      <div className="card-industrial w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-display font-bold mb-2">Create Account</h2>
          <p className="text-stone-500 font-medium">Join Outkar today</p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700 text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-darkBase mb-1">Full Name *</label>
              <input
                type="text"
                name="name"
                className="input-industrial"
                placeholder="Ramesh Kumar"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-darkBase mb-1">Email Address *</label>
              <input
                type="email"
                name="email"
                className="input-industrial"
                placeholder="ramesh@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-darkBase mb-1">Mobile Number *</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l border-y-2 border-l-2 border-darkBase bg-stone-100 text-darkBase font-bold font-display">+91</span>
                <input
                  type="tel"
                  name="phone"
                  className="input-industrial rounded-none rounded-r"
                  placeholder="Enter 10 digit number"
                  value={formData.phone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData(prev => ({ ...prev, phone: val }));
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-1">
                <label className="block text-sm font-bold text-darkBase">City / Address *</label>
              </div>
              <input
                type="text"
                name="address"
                className="input-industrial"
                placeholder="Delhi"
                value={formData.address}
                onChange={handleChange}
              />
              <LocationInput 
                onLocationFetch={(data) => setFormData(prev => ({...prev, address: data.address || data.city}))} 
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-darkBase mb-1">Password *</label>
              <input
                type="password"
                name="password"
                className="input-industrial"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            
            <button type="submit" className="btn-primary w-full flex justify-center py-4 mt-6">
              Continue
            </button>

            <div className="text-center mt-4">
              <span className="text-sm font-medium text-stone-500">Already have an account? </span>
              <Link to="/login" className="text-sm font-bold text-primary hover:underline">Log in</Link>
            </div>
          </form>
        )}

        {/* Step 2: Role Selection */}
        {step === 2 && (
          <div className="space-y-6">
            <button onClick={() => setStep(1)} className="text-sm font-bold text-stone-500 flex items-center gap-1 hover:text-darkBase mb-2">
              <ArrowLeft size={16} /> Back
            </button>
            <label className="block text-lg font-bold text-darkBase text-center mb-4">I am joining as a...</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => selectRole('WORKER')}
                disabled={loading}
                className="border-2 p-6 flex flex-col items-center gap-3 transition-all duration-200 border-stone-200 hover:border-primary bg-white hover:bg-primary/5 shadow-sm"
              >
                <User size={36} className="text-primary" />
                <span className="font-bold font-display text-darkBase">Worker</span>
                <span className="text-xs text-stone-500 text-center">Looking for daily wage work</span>
              </button>

              <button
                type="button"
                onClick={() => selectRole('EMPLOYER')}
                disabled={loading}
                className="border-2 p-6 flex flex-col items-center gap-3 transition-all duration-200 border-stone-200 hover:border-accent bg-white hover:bg-accent/5 shadow-sm"
              >
                <Briefcase size={36} className="text-accent" />
                <span className="font-bold font-display text-darkBase">Employer</span>
                <span className="text-xs text-stone-500 text-center">Looking to hire workers</span>
              </button>
            </div>
            {loading && <p className="text-center text-sm font-bold text-stone-500 mt-4">Creating profile...</p>}
          </div>
        )}

        {/* Step 3: Worker Details */}
        {step === 3 && (
          <form onSubmit={handleStep3Submit} className="space-y-5">
            <button type="button" onClick={() => setStep(2)} className="text-sm font-bold text-stone-500 flex items-center gap-1 hover:text-darkBase mb-2">
              <ArrowLeft size={16} /> Back
            </button>
            
            <div>
              <label className="block text-sm font-bold text-darkBase mb-1">Job Profile / Work Type *</label>
              <select
                name="jobType"
                className="input-industrial"
                value={formData.jobType}
                onChange={handleChange}
              >
                <option value="">Select Primary Skill</option>
                {commonJobs.map(job => (
                  <option key={job} value={job}>{job}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-darkBase mb-1">Experience (Years) [Optional]</label>
              <input
                type="number"
                name="experience"
                min="0"
                className="input-industrial"
                placeholder="e.g. 2"
                value={formData.experience}
                onChange={handleChange}
              />
            </div>

            <div className="flex items-center gap-3 bg-stone-50 p-4 border-2 border-stone-200">
              <input
                type="checkbox"
                id="availability"
                name="availability"
                className="w-5 h-5 accent-primary"
                checked={formData.availability}
                onChange={handleChange}
              />
              <label htmlFor="availability" className="font-bold text-darkBase cursor-pointer">
                I am available for work immediately
              </label>
            </div>

            <button 
              type="submit" 
              className="btn-primary w-full flex justify-center items-center gap-2 py-4 mt-6"
              disabled={loading}
            >
              {loading ? 'Creating Profile...' : 'Complete Registration'}
              {!loading && <ArrowRight size={20} />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
