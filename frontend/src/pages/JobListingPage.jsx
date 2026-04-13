import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, MapPin, IndianRupee, Search, Filter } from 'lucide-react';
import Badge from '../components/common/Badge';
import SkeletonCard from '../components/common/SkeletonCard';
import { MAJOR_CITIES } from '../utils/constants';

const JobListingPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    city: '',
    skillNeeded: '',
    minWage: ''
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.city) queryParams.append('city', filters.city);
      if (filters.skillNeeded) queryParams.append('skill', filters.skillNeeded);
      if (filters.minWage) queryParams.append('minWage', filters.minWage);

      const res = await api.get(`/jobs?${queryParams.toString()}`);
      setJobs(res.data.jobs);
    } catch (err) {
      console.error("Failed to fetch jobs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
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
                name="skillNeeded"
                value={filters.skillNeeded}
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
              <label className="block text-xs font-bold text-darkBase uppercase mb-2">Min. Daily Wage (₹)</label>
              <div className="relative">
                <IndianRupee size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="number"
                  name="minWage"
                  placeholder="e.g. 500"
                  value={filters.minWage}
                  onChange={handleFilterChange}
                  className="input-industrial pl-9 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow space-y-6">
        <div className="flex justify-between items-end border-b-4 border-primary pb-4">
          <div>
            <h1 className="text-4xl font-display font-bold mb-2">Available Jobs</h1>
            <p className="text-stone-500 font-medium">{jobs.length} opportunities matching your criteria</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : jobs.length > 0 ? (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.id} className="card-industrial card-hoverable flex flex-col sm:flex-row gap-6 justify-between items-start">
                <div className="flex-grow">
                  <div className="flex flex-wrap gap-2 items-center mb-3">
                    <Badge variant="primary">{job.skillNeeded}</Badge>
                    <span className="text-xs font-bold text-darkBase bg-stone-100 px-2 py-1 uppercase tracking-wider">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <h3 className="text-2xl font-bold font-display mb-2">{job.title}</h3>
                  <div className="text-sm font-bold text-stone-500 mb-3 block">
                    {job.employer?.companyName || 'Individual Employer'}
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm font-medium text-stone-600 mb-4 bg-stone-50 p-3 border-l-4 border-stone-300">
                    <span className="flex items-center gap-1"><MapPin size={16} className="text-darkBase"/> {job.city}, {job.state}</span>
                    <span className="flex items-center gap-1"><IndianRupee size={16} className="text-darkBase"/> {job.wage}/day</span>
                    <span className="flex items-center gap-1 font-bold">{job.duration || 'Not specified'}</span>
                    <span className="flex items-center gap-1">{job.workersNeeded || 1} Workers req.</span>
                  </div>
                  
                  <p className="text-stone-600 text-sm line-clamp-2 md:line-clamp-3 mb-4">
                    {job.description}
                  </p>
                </div>

                <div className="shrink-0 w-full sm:w-auto flex flex-col gap-3 justify-end items-end h-full">
                  <div className="text-2xl font-bold font-display flex items-center text-green-700">
                    <IndianRupee size={24} /> {job.wage}
                  </div>
                  <Link to={`/jobs/${job.id}`} className="btn-primary w-full sm:w-auto text-center mt-auto">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card-industrial text-center py-20 border-dashed border-4 border-stone-300 shadow-none">
            <Search size={48} className="mx-auto text-stone-300 mb-4" />
            <h3 className="text-xl font-bold mb-2 font-display">No jobs found</h3>
            <p className="text-stone-500 mb-6">Try adjusting your filters or location to find more opportunities.</p>
            <button 
              onClick={() => setFilters({city: '', skillNeeded: '', minWage: ''})}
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

export default JobListingPage;
