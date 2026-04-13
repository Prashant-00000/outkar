import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { User, MapPin, Briefcase, IndianRupee, Search, Filter, CheckCircle } from 'lucide-react';
import Badge from '../components/common/Badge';
import { MAJOR_CITIES } from '../utils/constants';
import RatingStars from '../components/common/RatingStars';
import SkeletonCard from '../components/common/SkeletonCard';

const WorkerListingPage = () => {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    city: '',
    skill: '',
    experience: '',
    minRating: '',
    verified: false
  });

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.city) queryParams.append('city', filters.city);
      if (filters.skill) queryParams.append('skill', filters.skill);
      if (filters.experience) queryParams.append('experience', filters.experience);
      if (filters.minRating) queryParams.append('minRating', filters.minRating);
      if (filters.verified) queryParams.append('verified', 'true');

      const res = await api.get(`/workers?${queryParams.toString()}`);
      setWorkers(res.data.workers);
    } catch (err) {
      console.error("Failed to fetch workers", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, [filters]);

  const handleFilterChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFilters({ ...filters, [e.target.name]: value });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 w-full flex flex-col md:flex-row gap-8">
      
      {/* Filters Sidebar */}
      <div className="w-full md:w-64 shrink-0 space-y-6">
        <div className="card-industrial sticky top-24">
           <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <Filter size={20} className="text-primary" /> Filters
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-darkBase uppercase mb-2">Location</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
                <select
                  name="city"
                  value={filters.city}
                  onChange={handleFilterChange}
                  className="input-industrial pl-9 py-2 text-sm bg-white"
                >
                  <option value="">Any City</option>
                  {MAJOR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-darkBase uppercase mb-2">Trade / Skill</label>
              <select
                name="skill"
                value={filters.skill}
                onChange={handleFilterChange}
                className="input-industrial py-2 text-sm bg-white"
              >
                <option value="">All Trades</option>
                <option value="Mason">Mason</option>
                <option value="Electrician">Electrician</option>
                <option value="Plumber">Plumber</option>
                <option value="Carpenter">Carpenter</option>
                <option value="Painter">Painter</option>
                <option value="Helper">Helper</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-darkBase uppercase mb-2">Min Experience (Yrs)</label>
              <input
                type="number"
                name="experience"
                placeholder="e.g. 2"
                min="0"
                value={filters.experience}
                onChange={handleFilterChange}
                className="input-industrial py-2 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkBase uppercase mb-2">Min Rating</label>
              <select
                name="minRating"
                value={filters.minRating}
                onChange={handleFilterChange}
                className="input-industrial py-2 text-sm bg-white"
              >
                <option value="">Any Rating</option>
                <option value="1">1 Star & Up</option>
                <option value="2">2 Stars & Up</option>
                <option value="3">3 Stars & Up</option>
                <option value="4">4 Stars & Up</option>
                <option value="5">5 Stars Only</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t-2 border-stone-200">
              <input 
                type="checkbox" 
                id="verified" 
                name="verified"
                checked={filters.verified}
                onChange={handleFilterChange} 
                className="w-4 h-4 text-primary"
              />
              <label htmlFor="verified" className="text-sm font-bold flex items-center gap-1 cursor-pointer">
                Verified Only <CheckCircle size={14} className="text-green-600"/>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow space-y-6">
        <div className="flex justify-between items-end border-b-4 border-primary pb-4">
          <div>
             <h1 className="text-4xl font-display font-bold mb-2">Hire Skilled Workers</h1>
             <p className="text-stone-500 font-medium">{workers.length} professionals available</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : workers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {workers.map(worker => (
              <div key={worker.id} className="card-industrial card-hoverable flex flex-col gap-4">
                <div className="flex items-start gap-4">
                   <div className="w-16 h-16 bg-stone-200 border-2 border-darkBase rounded-xl overflow-hidden shrink-0">
                    {worker.photoUrl ? (
                      <img src={worker.photoUrl} alt="profile" className="w-full h-full object-cover" />
                    ) : (
                      <User size={32} className="m-auto h-full text-stone-400" />
                    )}
                  </div>
                  <div className="flex-grow">
                     <Link to={`/workers/${worker.userId}`} className="font-bold text-xl font-display hover:text-primary transition-colors hover:underline flex items-center gap-1">
                        {worker.user.name} 
                        {worker.verificationStatus === 'VERIFIED' && <CheckCircle size={16} className="text-green-600" title="Verified Worker"/>}
                     </Link>
                     <div className="flex items-center gap-1 mb-1">
                       <RatingStars rating={worker.averageRating} size={14} />
                       <span className="text-xs font-bold text-stone-600 ml-1">{worker.averageRating > 0 ? worker.averageRating : 'New'}</span>
                     </div>
                     <div className="flex gap-2 items-center text-sm font-bold text-stone-500 mb-1">
                        <MapPin size={14}/> {worker.city}
                     </div>
                     <Badge variant={worker.isAvailable ? 'success' : 'default'} className="!text-[10px] !py-0">
                        {worker.isAvailable ? 'Available Now' : 'Currently Busy'}
                     </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2">
                   <div className="bg-stone-50 border-2 border-stone-100 p-2 text-center rounded">
                      <div className="text-xs font-bold text-stone-500 uppercase">Experience</div>
                      <div className="font-bold">{worker.experience} yrs</div>
                   </div>
                   <div className="bg-stone-50 border-2 border-stone-100 p-2 text-center rounded">
                      <div className="text-xs font-bold text-stone-500 uppercase">Daily Wage</div>
                      <div className="font-bold text-green-700">₹{worker.dailyWage || 'N/A'}</div>
                   </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {worker.skills.slice(0, 3).map((skill, index) => (
                    <Badge key={index} variant="primary">{skill}</Badge>
                  ))}
                  {worker.skills.length > 3 && (
                     <Badge variant="default">+{worker.skills.length - 3}</Badge>
                  )}
                </div>

                <Link to={`/workers/${worker.userId}`} className="btn-secondary text-center mt-auto w-full border-t-2 border-stone-200 !bg-stone-50 hover:!bg-stone-200 hover:text-darkBase">
                  View Full Profile
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="card-industrial text-center py-20 border-dashed border-4 border-stone-300 shadow-none">
            <Search size={48} className="mx-auto text-stone-300 mb-4" />
            <h3 className="text-xl font-bold mb-2 font-display">No workers found</h3>
            <p className="text-stone-500 mb-6">Try adjusting your filters or location to discover more talent.</p>
            <button 
              onClick={() => setFilters({city: '', skill: '', experience: '', minRating: '', verified: false})}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default WorkerListingPage;
