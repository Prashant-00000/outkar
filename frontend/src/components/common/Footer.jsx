import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-darkBase text-white border-t-4 border-primary mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-2">
          <h2 className="font-display font-bold text-2xl flex items-center gap-2 mb-4">
            <span className="text-primary">⚙</span> Outkar
          </h2>
          <p className="text-stone-400 max-w-sm">
            India's modern digital market for connecting skilled blue-collar workers with reliable contractors and homeowners.
          </p>
        </div>
        
        <div>
          <h3 className="font-bold text-lg mb-4 text-white">For Workers</h3>
          <ul className="space-y-2 text-stone-400 font-medium">
            <li><Link to="/jobs" className="hover:text-primary transition-colors">Browse Jobs</Link></li>
            <li><Link to="/login" className="hover:text-primary transition-colors">Create Profile</Link></li>
            <li><Link to="#" className="hover:text-primary transition-colors">Safety Guidelines</Link></li>
          </ul>
        </div>
        
        <div>
          <h3 className="font-bold text-lg mb-4 text-white">For Employers</h3>
          <ul className="space-y-2 text-stone-400 font-medium">
            <li><Link to="/workers" className="hover:text-primary transition-colors">Hire Workers</Link></li>
            <li><Link to="/login" className="hover:text-primary transition-colors">Post a Job</Link></li>
            <li><Link to="#" className="hover:text-primary transition-colors">Pricing</Link></li>
          </ul>
        </div>
      </div>
      <div className="bg-stone-950 py-4 text-center text-sm font-medium text-stone-500">
        <p>© {new Date().getFullYear()} Digital Labour Chowk. Built for India.</p>
      </div>
    </footer>
  );
};

export default Footer;
