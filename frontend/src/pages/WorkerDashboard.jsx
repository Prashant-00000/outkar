import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Briefcase, User, MapPin, IndianRupee, Bell, History, CheckCircle } from 'lucide-react';
import SkeletonCard from '../components/common/SkeletonCard';
import Badge from '../components/common/Badge';
import WorkerProfileModal from '../components/worker/WorkerProfileModal';
import ImageUpload from '../components/common/ImageUpload';

const WorkerDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    // In a real app we'd fetch recommended jobs and stats based on user's skills
    // For now we'll fetch all jobs and filter
    const fetchDashboard = async () => {
      try {
        const [jobsRes, appsRes] = await Promise.all([
          api.get('/jobs'),
          api.get('/applications/worker/my-applications')
        ]);
        
        // Mock matching logic: if worker city matches job city, recommend it
        // Or just show latest jobs
        const allJobs = jobsRes.data.jobs;
        const myApps = appsRes.data.applications;
        
        const recommended = user.worker?.city 
          ? allJobs.filter(j => j.city.toLowerCase() === user.worker.city.toLowerCase())
          : allJobs.slice(0, 5); // Just latest 5 if no city

        setDashboardData({
          recommendedJobs: recommended,
          applications: myApps,
          stats: {
            applied: myApps.length,
            hired: myApps.filter(a => a.status === 'HIRED').length
          }
        });
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.worker) {
      fetchDashboard();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="md:col-span-3 space-y-6">
            <h2 className="text-2xl font-bold font-display">Recommended Jobs</h2>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Welcome back, {user?.name}</h1>
        <p className="text-stone-500 font-medium">Ready to find your next gig? Let's get to work.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar - Profile & Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card-industrial">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-stone-200 border-2 border-darkBase rounded-full overflow-hidden shrink-0">
                {user?.worker?.photoUrl ? (
                  <img src={user.worker.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={32} className="m-auto h-full text-stone-400" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-lg font-display">{user?.name}</h3>
                <p className="text-sm text-stone-500">{user?.worker?.skills?.[0] || 'Unspecified Skill'}</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500 font-medium">Completed Jobs</span>
                <span className="font-bold">{dashboardData?.stats?.hired || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500 font-medium">Active Applications</span>
                <span className="font-bold">{dashboardData?.stats?.applied || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500 font-medium">Expected Wage</span>
                <span className="font-bold">₹{user?.worker?.dailyWage || '--'}/day</span>
              </div>
            </div>

            <button onClick={() => setIsProfileModalOpen(true)} className="btn-secondary w-full flex items-center justify-center gap-2 mb-4">
              <User size={16} /> Edit Profile
            </button>

            <div className="space-y-4">
              <ImageUpload 
                title="Update Profile Photo" 
                endpoint="/upload/photo" 
                onSuccess={() => window.location.reload()} 
              />

              {user?.worker?.verificationStatus === 'VERIFIED' ? (
                <div className="card-industrial border-2 border-green-200 bg-green-50 p-4 flex items-center gap-2 text-green-700">
                  <CheckCircle size={20} />
                  <span className="font-bold text-sm">Government ID Verified</span>
                </div>
              ) : user?.worker?.verificationStatus === 'PENDING' ? (
                <div className="card-industrial border-2 border-yellow-300 bg-yellow-50 p-4 text-yellow-800 font-bold text-sm">
                  ID Verification Pending Admin Review
                </div>
              ) : (
                <ImageUpload 
                  title="Upload ID Proof for Verification" 
                  endpoint="/upload/id-proof"
                  onSuccess={() => window.location.reload()} 
                />
              )}
            </div>
          </div>

          <div className="card-industrial bg-darkBase text-white border-primary">
            <h3 className="font-display font-bold text-lg flex items-center gap-2 mb-4 text-primary">
              <Bell size={20} /> Notifications
            </h3>
            <div className="text-stone-400 text-sm italic py-4 text-center">
              No new notifications right now.
            </div>
          </div>
        </div>

        {/* Main Content - Jobs & Applications */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* Recent Applications */}
          {dashboardData?.applications?.length > 0 && (
            <section>
              <h2 className="text-2xl font-display font-bold mb-4 flex items-center gap-2">
                <History size={24} className="text-primary" /> Your Applications
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dashboardData.applications.slice(0, 4).map(app => (
                  <div key={app.id} className="card-industrial card-hoverable p-4 flex justify-between items-center group">
                    <div>
                      <div className="font-bold mb-1 group-hover:text-primary transition-colors">{app.job.title}</div>
                      <div className="text-sm text-stone-500">{app.job.employer.companyName || 'Individual Employer'}</div>
                    </div>
                    <div>
                      <Badge variant={
                        app.status === 'HIRED' ? 'success' : 
                        app.status === 'REJECTED' ? 'accent' :
                        app.status === 'SHORTLISTED' ? 'primary' : 'default'
                      }>
                        {app.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recommended Jobs */}
          <section>
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-2xl font-display font-bold flex items-center gap-2">
                <Briefcase size={24} className="text-primary" /> Recommended for You
              </h2>
              <a href="/jobs" className="text-sm font-bold text-stone-500 hover:text-darkBase underline underline-offset-2">View All</a>
            </div>

            <div className="space-y-4">
              {dashboardData?.recommendedJobs?.length > 0 ? (
                dashboardData.recommendedJobs.map(job => (
                  <div key={job.id} className="card-industrial card-hoverable flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="primary">{job.skillNeeded}</Badge>
                        <span className="text-sm text-stone-500 flex items-center gap-1">
                          <MapPin size={14} /> {job.city}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold font-display mb-1">{job.title}</h3>
                      <p className="text-stone-600 text-sm line-clamp-2">{job.description}</p>
                    </div>
                    
                    <div className="shrink-0 flex flex-col items-end gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-none border-stone-100">
                      <div className="text-xl font-bold flex items-center text-green-700">
                        <IndianRupee size={20} /> {job.wage} <span className="text-sm text-stone-500 font-medium">/day</span>
                      </div>
                      <button className="btn-primary w-full md:w-auto">View & Apply</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="card-industrial text-center py-12">
                  <Briefcase size={48} className="mx-auto text-stone-300 mb-4" />
                  <h3 className="text-lg font-bold mb-2">No recommended jobs found</h3>
                  <p className="text-stone-500 w-full mb-6">Try adding more skills to your profile or expanding your location to see more opportunities.</p>
                  <a href="/jobs" className="btn-secondary">Browse All Jobs</a>
                </div>
              )}
            </div>
          </section>
          
        </div>
      </div>
      <WorkerProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} worker={user?.worker} onUpdateSuccess={() => {}} />
    </div>
  );
};

export default WorkerDashboard;
