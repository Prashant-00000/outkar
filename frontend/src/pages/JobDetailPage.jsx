import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Briefcase, MapPin, IndianRupee, ArrowLeft, Building2, UserCircle, AlignLeft, CheckCircle, Clock } from 'lucide-react';
import Badge from '../components/common/Badge';
import SkeletonCard from '../components/common/SkeletonCard';

const JobDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);

  useEffect(() => {
    const fetchJobData = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.job);
        
        // If logged in as worker, check if already applied
        if (user && user.role === 'WORKER') {
          const appsRes = await api.get('/applications/worker/my-applications');
          const existingApp = appsRes.data.applications.find(app => app.jobId === parseInt(id));
          if (existingApp) {
            setApplicationStatus(existingApp.status);
          }
        }
      } catch (err) {
        console.error("Failed to fetch job details", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchJobData();
  }, [id, user]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post('/applications', { jobId: parseInt(id) });
      setApplicationStatus('APPLIED');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to apply for job');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 w-full space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-display font-bold">Job Not Found</h2>
        <p className="text-stone-500 mt-2">The job posting you are looking for doesn't exist or has been removed.</p>
        <Link to="/jobs" className="mt-6 inline-block btn-secondary">Browse All Jobs</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 w-full">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-stone-500 hover:text-darkBase font-bold mb-6 transition-colors">
        <ArrowLeft size={20} /> Back to Jobs
      </Link>

      <div className="card-industrial mb-8 border-t-8 border-t-primary relative">
        <div className="absolute top-6 right-6 flex flex-col items-end gap-2">
           <Badge variant={job.status === 'OPEN' ? 'success' : 'default'}>{job.status}</Badge>
           <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">
            Posted {new Date(job.createdAt).toLocaleDateString()}
           </span>
        </div>

        <div className="flex flex-wrap gap-2 items-center mb-4">
          <Badge variant="primary">{job.skillNeeded}</Badge>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-display font-bold mb-4 pr-32">{job.title}</h1>
        
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-darkBase rounded text-white flex items-center justify-center font-bold">
            {job.employer?.companyName ? <Building2 size={20}/> : <UserCircle size={20}/>}
          </div>
          <div>
            <div className="font-bold text-lg">{job.employer?.companyName || job.employer?.user?.name || 'Individual Employer'}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-stone-50 border-2 border-stone-200 rounded mb-8">
          {/* Location */}
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 border-2 border-stone-200 rounded shrink-0"><MapPin size={20} className="text-primary"/></div>
            <div>
              <div className="text-xs uppercase font-bold text-stone-500 tracking-wider">Location</div>
              <div className="font-bold text-sm">{job.city}, {job.state}</div>
            </div>
          </div>
          {/* Wage */}
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 border-2 border-stone-200 rounded shrink-0"><IndianRupee size={20} className="text-green-600"/></div>
            <div>
              <div className="text-xs uppercase font-bold text-stone-500 tracking-wider">Daily Wage</div>
              <div className="font-bold text-sm text-green-700">₹{job.wage}</div>
            </div>
          </div>
          {/* Skill */}
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 border-2 border-stone-200 rounded shrink-0"><Briefcase size={20} className="text-accent"/></div>
            <div>
              <div className="text-xs uppercase font-bold text-stone-500 tracking-wider">Skill Required</div>
              <div className="font-bold text-sm">{job.skillNeeded}</div>
            </div>
          </div>
          {/* Duration */}
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 border-2 border-stone-200 rounded shrink-0"><Clock size={20} className="text-primary"/></div>
            <div>
              <div className="text-xs uppercase font-bold text-stone-500 tracking-wider">Duration</div>
              <div className="font-bold text-sm">{job.duration || 'Not specified'}</div>
            </div>
          </div>
          {/* Workers */}
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 border-2 border-stone-200 rounded shrink-0"><UserCircle size={20} className="text-stone-600"/></div>
            <div>
              <div className="text-xs uppercase font-bold text-stone-500 tracking-wider">Workers Needed</div>
              <div className="font-bold text-sm">{job.workersNeeded || 1} Person(s)</div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-display font-bold mb-4 flex items-center gap-2">
              <AlignLeft size={24} className="text-primary"/> Description
            </h2>
            <p className="text-stone-700 leading-relaxed font-medium whitespace-pre-wrap">
              {job.description}
            </p>
          </section>

          {((job.requiredTools && job.requiredTools.length > 0) || job.accommodation) && (
            <section>
              <h2 className="text-2xl font-display font-bold mb-4 flex items-center gap-2">
                <CheckCircle size={24} className="text-primary"/> Requirements & Perks
              </h2>
              <ul className="space-y-2">
                {job.requiredTools && job.requiredTools.map((tool, i) => (
                  <li key={i} className="flex items-start gap-2 text-stone-700 font-medium">
                    <span className="text-primary mt-1">•</span> Must bring: {tool}
                  </li>
                ))}
                {job.accommodation && (
                  <li className="flex items-start gap-2 text-stone-700 font-medium">
                    <span className="text-green-600 mt-1">•</span> <span className="font-bold text-green-700">Accommodation provided</span>
                  </li>
                )}
              </ul>
            </section>
          )}
        </div>

        {/* Action Bottom Bar */}
        <div className="mt-12 pt-6 border-t-2 border-stone-200 flex flex-col md:flex-row gap-4 items-center justify-between bg-stone-50 p-6 rounded -m-6 -mb-6">
          <div>
            {!user && (
              <p className="text-stone-600 font-bold mb-2">You must be logged in to apply for this job.</p>
            )}
            {user?.role === 'EMPLOYER' && (
              <p className="text-stone-600 font-bold">Log in as a worker to apply.</p>
            )}
          </div>
          
          <div className="w-full md:w-auto">
            {!user ? (
              <Link to="/login" className="btn-primary w-full md:w-auto text-center block">Sign In to Apply</Link>
            ) : user.role === 'WORKER' ? (
              applicationStatus ? (
                <div className="bg-white border-2 border-darkBase px-8 py-3 font-bold font-display shadow-solid-sm flex items-center gap-2 cursor-not-allowed">
                  <CheckCircle size={20} className="text-green-600" /> 
                  Status: {applicationStatus}
                </div>
              ) : job.status !== 'OPEN' ? (
                <button disabled className="btn-secondary w-full md:w-auto opacity-50 cursor-not-allowed">Job Closed</button>
              ) : (
                <button 
                  onClick={handleApply} 
                  disabled={applying}
                  className="btn-primary w-full md:w-auto px-12 text-lg py-4 shadow-solid-lg"
                >
                  {applying ? 'Submitting...' : 'Apply Now'}
                </button>
              )
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailPage;
