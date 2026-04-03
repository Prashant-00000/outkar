import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Building2, Plus, Users, Briefcase, MapPin, IndianRupee } from 'lucide-react';
import SkeletonCard from '../components/common/SkeletonCard';
import Badge from '../components/common/Badge';
import EmployerProfileModal from '../components/employer/EmployerProfileModal';

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        // Fetch employer's jobs
        const res = await api.get('/jobs/employer/my-jobs');
        
        let activeJobs = 0;
        let totalApplicants = 0;

        const enhancedJobs = res.data.jobs.map(job => {
          if (job.status === 'OPEN') activeJobs++;
          totalApplicants += job.applications.length;
          return job;
        });

        setDashboardData({
          jobs: enhancedJobs,
          stats: {
            totalJobs: enhancedJobs.length,
            activeJobs,
            totalApplicants
          }
        });
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.employer) fetchDashboard();
    else setLoading(false);
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 w-full">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Welcome, {user?.employer?.companyName || user?.name}</h1>
          <p className="text-stone-500 font-medium">Manage your job postings and applicants.</p>
        </div>
        <Link to="/employer/jobs/new" className="btn-primary flex items-center gap-2">
          <Plus size={20} /> Post New Job
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar - Profile & Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card-industrial">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-stone-200 border-2 border-darkBase rounded-xl overflow-hidden shrink-0">
                {user?.employer?.logoUrl ? (
                  <img src={user.employer.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Building2 size={32} className="m-auto h-full text-stone-400" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-lg font-display">{user?.employer?.companyName || 'Individual'}</h3>
                <p className="text-sm text-stone-500">Employer</p>
              </div>
            </div>

            <div className="space-y-4 mb-6 pt-4 border-t-2 border-stone-100">
              <div className="flex justify-between items-center text-sm font-bold">
                <span className="text-stone-500 flex items-center gap-2"><Briefcase size={16}/> Active Jobs</span>
                <span>{dashboardData?.stats?.activeJobs || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold">
                <span className="text-stone-500 flex items-center gap-2"><Users size={16}/> Total Applicants</span>
                <span>{dashboardData?.stats?.totalApplicants || 0}</span>
              </div>
            </div>

            <button onClick={() => setIsProfileModalOpen(true)} className="btn-secondary w-full">
              Edit Company Profile
            </button>
          </div>
        </div>

        {/* Main Content - My Jobs */}
        <div className="lg:col-span-3 space-y-6">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Briefcase size={24} className="text-primary" /> Your Job Postings
          </h2>

          <div className="space-y-4">
            {dashboardData?.jobs?.length > 0 ? (
              dashboardData.jobs.map(job => (
                <div key={job.id} className="card-industrial card-hoverable flex flex-col md:flex-row gap-6 justify-between items-start">
                  <div className="flex-grow w-full">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold font-display">{job.title}</h3>
                      <Badge variant={job.status === 'OPEN' ? 'success' : 'default'}>{job.status}</Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm font-medium text-stone-500 mb-4">
                      <span className="flex items-center gap-1"><MapPin size={16}/> {job.city}</span>
                      <span className="flex items-center gap-1"><IndianRupee size={16}/> {job.wage}/day</span>
                      <span className="flex items-center gap-1">Req: {job.skillNeeded}</span>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-stone-50 border-2 border-stone-100 rounded">
                      <span className="font-bold text-sm text-stone-600">
                        {job.applications.length} Applicants
                      </span>
                      <Link to={`/employer/jobs/${job.id}/applications`} className="text-sm font-bold text-primary hover:underline">
                        View Applicants →
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card-industrial text-center py-16 border-dashed border-4 border-stone-300 shadow-none">
                <Briefcase size={48} className="mx-auto text-stone-300 mb-4" />
                <h3 className="text-xl font-bold mb-2 font-display">No jobs posted yet</h3>
                <p className="text-stone-500 mb-6">Create your first job posting to start receiving applications from workers in your area.</p>
                <Link to="/employer/jobs/new" className="btn-primary inline-flex items-center gap-2">
                  <Plus size={20} /> Create Job Post
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <EmployerProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} employer={user?.employer} onUpdateSuccess={() => {}} />
    </div>
  );
};

export default EmployerDashboard;
