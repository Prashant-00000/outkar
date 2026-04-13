import React, { useState } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { INDIAN_STATES, MAJOR_CITIES } from '../../utils/constants';

const EmployerProfileModal = ({ isOpen, onClose, employer, onUpdateSuccess }) => {
  const { updateAuthData, user } = useAuth();
  
  const [formData, setFormData] = useState({
    companyName: employer?.companyName || '',
    type: employer?.type || 'Individual',
    industry: employer?.industry || '',
    companySize: employer?.companySize || '1-10',
    city: employer?.city || '',
    state: employer?.state || '',
    gstNumber: employer?.gstNumber || ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.put('/employers/profile', formData);
      
      if (updateAuthData && res.data.profile) {
        updateAuthData({ ...user, employer: res.data.profile });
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
          <h2 className="text-2xl font-bold font-display">Edit Employer Profile</h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 border-2 border-red-200 font-bold">{error}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block font-bold mb-2">Company / Individual Name</label>
              <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="input-industrial w-full" />
            </div>

            <div>
              <label className="block font-bold mb-2">Employer Type</label>
              <select name="type" value={formData.type} onChange={handleChange} className="input-industrial w-full">
                <option value="Individual">Individual</option>
                <option value="Contractor">Contractor</option>
                <option value="Builder">Builder</option>
                <option value="Company">Company</option>
              </select>
            </div>

            <div>
              <label className="block font-bold mb-2">Company Size</label>
              <select name="companySize" value={formData.companySize} onChange={handleChange} className="input-industrial w-full">
                <option value="1-10">1-10 Employees</option>
                <option value="11-50">11-50 Employees</option>
                <option value="51-200">51-200 Employees</option>
                <option value="200+">200+ Employees</option>
              </select>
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
              <label className="block font-bold mb-2">Industry</label>
              <input type="text" name="industry" value={formData.industry} onChange={handleChange} className="input-industrial w-full" placeholder="e.g. Construction, Plumbing" />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold mb-2">GST Number</label>
              <input type="text" name="gstNumber" value={formData.gstNumber} onChange={handleChange} className="input-industrial w-full" placeholder="15-digit GSTIN" />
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

export default EmployerProfileModal;
