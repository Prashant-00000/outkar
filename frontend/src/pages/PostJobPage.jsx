import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Briefcase } from 'lucide-react';
import { INDIAN_STATES, MAJOR_CITIES } from '../utils/constants';
import LocationInput from '../components/common/LocationInput';

const PostJobPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [availableStates, setAvailableStates] = useState([...INDIAN_STATES]);
  const [availableCities, setAvailableCities] = useState([...MAJOR_CITIES]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skillNeeded: '',
    city: '',
    state: '',
    wage: '',
    requiredTools: '',
    duration: '',
    workersNeeded: 1,
    accommodation: false
  });

  const handleLocationFetch = (data) => {
    let newCity = data.city;
    let newState = data.state;

    if (newState) {
      setAvailableStates(prev => prev.includes(newState) ? prev : [...prev, newState].sort());
    }
    if (newCity) {
      setAvailableCities(prev => prev.includes(newCity) ? prev : [...prev, newCity].sort());
    }

    setFormData(prev => ({
       ...prev,
       city: newCity || prev.city,
       state: newState || prev.state
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/jobs', {
        ...formData,
        requiredTools: formData.requiredTools.split(',').map(item => item.trim()).filter(Boolean),
        wage: parseFloat(formData.wage),
        workersNeeded: parseInt(formData.workersNeeded, 10)
      });
      navigate('/employer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 w-full">
      <Link to="/employer/dashboard" className="inline-flex items-center gap-2 text-stone-500 hover:text-darkBase font-bold mb-6 transition-colors">
        <ArrowLeft size={20} /> Back to Dashboard
      </Link>
      
      <div className="card-industrial">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b-2 border-stone-200">
          <div className="w-12 h-12 bg-primary rounded flex items-center justify-center text-darkBase shrink-0 border-2 border-darkBase">
            <Briefcase size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">Post a New Job</h1>
            <p className="text-stone-500 font-medium text-sm">Fill out the details below to find the right worker.</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700 text-sm font-bold">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-darkBase mb-2">Job Title / Role</label>
            <input
              type="text"
              name="title"
              required
              className="input-industrial"
              placeholder="e.g. Master Mason for Wall Construction"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-darkBase mb-2">Primary Skill Needed</label>
              <select
                name="skillNeeded"
                required
                className="input-industrial bg-white"
                value={formData.skillNeeded}
                onChange={handleChange}
              >
                <option value="" disabled>Select a skill</option>
                <option value="Mason">Mason</option>
                <option value="Electrician">Electrician</option>
                <option value="Plumber">Plumber</option>
                <option value="Carpenter">Carpenter</option>
                <option value="Painter">Painter</option>
                <option value="Welder">Welder</option>
                <option value="Fitter">Fitter</option>
                <option value="Helper">General Helper</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-darkBase mb-2">Daily Wage Offered (₹)</label>
              <input
                type="number"
                name="wage"
                required
                className="input-industrial"
                placeholder="e.g. 800"
                value={formData.wage}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-darkBase mb-2">Duration</label>
              <input type="text" name="duration" required className="input-industrial" placeholder="e.g. 2 weeks, 5 days" value={formData.duration} onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-bold text-darkBase mb-2">Workers Needed</label>
              <input type="number" min="1" name="workersNeeded" required className="input-industrial" placeholder="1" value={formData.workersNeeded} onChange={handleChange} />
            </div>
          </div>

          <div className="mb-6 border-b-2 border-stone-100 pb-6">
            <label className="block text-sm font-bold text-darkBase mb-2">Location Setup</label>
            <LocationInput onLocationFetch={handleLocationFetch} className="mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-darkBase mb-2">State</label>
                <select
                  name="state"
                  required
                  className="input-industrial bg-white w-full"
                  value={formData.state}
                  onChange={handleChange}
                >
                  <option value="" disabled>Select State</option>
                  {availableStates.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-darkBase mb-2">City</label>
                <select
                  name="city"
                  required
                  className="input-industrial bg-white w-full"
                  value={formData.city}
                  onChange={handleChange}
                >
                  <option value="" disabled>Select City</option>
                  {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-darkBase mb-2">Job Description</label>
            <textarea
              name="description"
              required
              className="input-industrial min-h-[120px]"
              placeholder="Describe the work to be done, location details, and duration..."
              value={formData.description}
              onChange={handleChange}
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-bold text-darkBase mb-2">Required Tools (Optional)</label>
            <input
              type="text"
              name="requiredTools"
              className="input-industrial text-sm"
              placeholder="Comma separated: E.g. Drill, Saw, Helmet"
              value={formData.requiredTools}
              onChange={handleChange}
            />
          </div>

          <div className="flex items-center gap-3 p-4 border-2 border-stone-200">
            <input type="checkbox" name="accommodation" id="acc" checked={formData.accommodation} onChange={handleChange} className="w-5 h-5 border-2 border-darkBase" />
            <label htmlFor="acc" className="font-bold cursor-pointer text-sm">I will provide accommodation for the workers</label>
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full md:w-auto px-8"
            >
              {loading ? 'Posting...' : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJobPage;
