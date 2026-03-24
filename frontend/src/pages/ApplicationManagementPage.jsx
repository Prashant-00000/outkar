import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Check, X, Bell, User, Phone } from 'lucide-react';
import Badge from '../components/common/Badge';
import SkeletonCard from '../components/common/SkeletonCard';

const ApplicationManagementPage = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const [jobRes, appsRes] = await Promise.all([
          api.get(`/jobs/${id}`),
          api.get(`/applications/employer/job/${id}`)
        ]);
        
        setJob(jobRes.data.job);
        setApplications(appsRes.data.applications);
      } catch (err) {
        console.error("Failed to fetch applications", err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [id]);

  const updateStatus = async (applicationId, newStatus) => {
    try {
      await api.put(`/applications/${applicationId}`, { status: newStatus });
      
      // Update local state
      setApplications(prev => prev.map(app => 
        app.id === applicationId ? { ...app, status: newStatus } : app
      ));
      
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8 w-full space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 w-full">
      <Link to="/employer/dashboard" className="inline-flex items-center gap-2 text-stone-500 hover:text-darkBase font-bold mb-6 transition-colors">
        <ArrowLeft size={20} /> Back to Dashboard
      </Link>

      <div className="card-industrial mb-8 bg-darkBase text-white border-primary">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-primary font-bold text-sm uppercase tracking-wider mb-1 block">Managing Applications For</span>
            <h1 className="text-3xl font-display font-bold mb-2">{job?.title}</h1>
            <p className="text-stone-400 font-medium text-sm flex gap-4">
              <span>{job?.city}</span>
              <span>₹{job?.wage}/day</span>
              <span>Needs: {job?.skillNeeded}</span>
            </p>
          </div>
          <div>
            <Badge variant={job?.status === 'OPEN' ? 'primary' : 'default'} className="!border-white">
              {job?.status}
            </Badge>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
          Applicants <span className="text-stone-400 font-display font-bold">({applications.length})</span>
        </h2>

        <div className="space-y-4">
          {applications.length > 0 ? (
            applications.map(app => (
              <div key={app.id} className={`card-industrial transition-colors ${
                app.status === 'HIRED' ? 'border-l-8 border-l-green-500' :
                app.status === 'REJECTED' ? 'opacity-70 border-l-8 border-l-accent' :
                'border-l-8 border-l-primary'
              }`}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  
                  {/* Worker Info */}
                  <div className="flex gap-4 items-center">
                    <div className="w-16 h-16 bg-stone-200 border-2 border-darkBase rounded-full overflow-hidden shrink-0">
                      {app.worker.photoUrl ? (
                         <img src={app.worker.photoUrl} alt="Worker" className="w-full h-full object-cover" />
                      ) : (
                         <User size={32} className="m-auto h-full text-stone-400" />
                      )}
                    </div>
                    <div>
                      <Link to={`/workers/${app.worker.userId}`} className="font-bold text-lg font-display hover:text-primary transition-colors hover:underline">
                        {app.worker.user.name}
                      </Link>
                      <div className="text-sm font-medium text-stone-500 flex flex-wrap gap-2 mt-1">
                        <span>{app.worker.experience} yrs exp</span> • 
                        <span>Asks ₹{app.worker.dailyWage}/day</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Status */}
                  <div className="flex flex-col items-end gap-3 w-full md:w-auto">
                    <Badge variant={
                        app.status === 'HIRED' ? 'success' : 
                        app.status === 'REJECTED' ? 'accent' :
                        app.status === 'SHORTLISTED' ? 'primary' : 'default'
                    }>
                      {app.status}
                    </Badge>
                    
                    {app.status === 'APPLIED' || app.status === 'SHORTLISTED' ? (
                      <div className="flex gap-2 w-full md:w-auto mt-2">
                        <button 
                          onClick={() => updateStatus(app.id, 'SHORTLISTED')}
                          className="px-4 py-2 text-sm font-bold border-2 border-darkBase hover:bg-stone-100 transition-colors"
                          disabled={app.status === 'SHORTLISTED'}
                        >
                          Shortlist
                        </button>
                        <button 
                          onClick={() => updateStatus(app.id, 'HIRED')}
                          className="px-4 py-2 text-sm font-bold bg-green-500 text-darkBase border-2 border-darkBase hover:bg-green-400 shadow-solid-sm transition-all flex items-center gap-1"
                        >
                          <Check size={16} /> Hire
                        </button>
                        <button 
                          onClick={() => updateStatus(app.id, 'REJECTED')}
                          className="px-4 py-2 text-sm font-bold bg-accent text-white border-2 border-darkBase hover:bg-red-500 shadow-solid-sm transition-all flex items-center gap-1"
                        >
                          <X size={16} /> Reject
                        </button>
                      </div>
                    ) : app.status === 'HIRED' ? (
                      <div className="flex items-center gap-2 mt-2 bg-green-50 border-2 border-green-200 px-4 py-2 rounded text-green-800 font-bold text-sm">
                        <Phone size={16} />
                        Contact: {app.worker.user.phone}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ))
          ) : (
             <div className="card-industrial text-center py-16 border-dashed border-4 border-stone-300 shadow-none">
                <Bell size={48} className="mx-auto text-stone-300 mb-4" />
                <h3 className="text-xl font-bold mb-2 font-display">No applications yet</h3>
                <p className="text-stone-500 mb-6">When workers apply for this job, they will appear here.</p>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationManagementPage;
