import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { INDIAN_STATES, MAJOR_CITIES } from '../../utils/constants';

const WorkerProfileModal = ({ isOpen, onClose, worker, onUpdateSuccess }) => {
  const { updateAuthData, user } = useAuth();
  
  const [formData, setFormData] = useState({
    skills: worker?.skills || [],
    experience: worker?.experience || 0,
    city: worker?.city || '',
    state: worker?.state || '',
    isAvailable: worker?.isAvailable ?? true,
    bio: worker?.bio || '',
    dailyWage: worker?.dailyWage || '',
    languages: worker?.languages || [],
    workTypePref: worker?.workTypePref || 'Daily',
    accommodation: worker?.accommodation ?? false,
    toolsOwned: worker?.toolsOwned || []
  });

  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.put('/workers/profile', formData);
      
      // Update global user state
      if (updateAuthData && res.data.profile) {
        updateAuthData({ ...user, worker: res.data.profile });
      }

      onUpdateSuccess(res.data.profile);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white border-2 border-darkBase w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b-2 border-stone-200">
          <h2 className="text-2xl font-bold font-display">Edit Worker Profile</h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 border-2 border-red-200 font-bold">{error}</div>
          )}

          {/* Skills Section */}
          <div className="space-y-4">
            <label className="block font-bold">Your Skills / Trades</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="e.g. Mason, Plumber, Painter"
                className="input-industrial flex-grow"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
              />
              <button type="button" onClick={handleAddSkill} className="btn-secondary flex items-center shrink-0">
                <Plus size={20} /> Add
              </button>
            </div>
            {formData.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {formData.skills.map(skill => (
                  <div key={skill} className="bg-stone-100 border-2 border-stone-200 px-3 py-1 flex items-center gap-2 rounded">
                    <span className="font-bold text-sm">{skill}</span>
                    <button type="button" onClick={() => handleRemoveSkill(skill)} className="text-red-500 hover:text-red-700">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-bold mb-2">Years of Experience</label>
              <input type="number" name="experience" min="0" value={formData.experience} onChange={handleChange} className="input-industrial w-full" />
            </div>
            <div>
              <label className="block font-bold mb-2">Expected Daily Wage (₹)</label>
              <input type="number" name="dailyWage" min="0" value={formData.dailyWage} onChange={handleChange} className="input-industrial w-full" />
            </div>

            <div>
              <label className="block font-bold mb-2">State</label>
              <select name="state" value={formData.state} onChange={handleChange} className="input-industrial w-full" required>
                <option value="">Select State</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block font-bold mb-2">City</label>
              <select name="city" value={formData.city} onChange={handleChange} className="input-industrial w-full" required>
                <option value="">Select City</option>
                {MAJOR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-2">Preferred Work Type</label>
              <select name="workTypePref" value={formData.workTypePref} onChange={handleChange} className="input-industrial w-full">
                <option value="Daily">Daily Wage</option>
                <option value="Contract">Contract</option>
                <option value="Full-time">Full-time</option>
              </select>
            </div>

            <div>
              <label className="block font-bold mb-2">Aadhaar Number <span className="text-xs font-normal text-stone-500">(Private)</span></label>
              <input type="text" name="aadhaarNumber" value={formData.aadhaarNumber} onChange={handleChange} className="input-industrial w-full" placeholder="12-digit number" />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold mb-2">Tools / Equipment Owned</label>
              <input type="text" name="toolsOwned" value={formData.toolsOwned} onChange={handleChange} className="input-industrial w-full" placeholder="e.g. Drill, Power Saw, Spanner Set" />
            </div>

            <div className="md:col-span-2 border-2 border-stone-200 p-4 flex items-center gap-4">
              <input type="checkbox" name="accommodation" checked={formData.accommodation} onChange={handleChange} id="acc-check" className="w-6 h-6 border-2 border-darkBase" />
              <label htmlFor="acc-check" className="font-bold flex-grow cursor-pointer">I require accommodation if traveling for work</label>
            </div>
            
            <div className="md:col-span-2 border-2 border-stone-200 p-4 flex items-center gap-4">
              <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} id="avail-check" className="w-6 h-6 border-2 border-darkBase" />
              <label htmlFor="avail-check" className="font-bold flex-grow cursor-pointer">I am currently available for work</label>
            </div>
          </div>

          <div className="pt-6 border-t-2 border-stone-200 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-6 py-3 font-bold text-stone-600 hover:text-darkBase">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkerProfileModal;
