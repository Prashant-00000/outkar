import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Menu } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-white border-b-2 border-darkBase p-4 flex justify-between items-center z-50 sticky top-0 shadow-sm">
      <Link to="/" className="font-display font-bold text-xl md:text-2xl flex items-center gap-2 group">
        <span className="text-primary text-2xl group-hover:rotate-180 transition-transform duration-500">⚙</span>
        Outkar
      </Link>
      
      <nav className="hidden md:flex items-center gap-6 font-bold">
        <Link to="/workers" className="hover:text-primary transition-colors">Find Workers</Link>
        <Link to="/jobs" className="hover:text-primary transition-colors">Find Jobs</Link>
        
        {user ? (
          <div className="flex items-center gap-4">
            <Link 
              to={user.role === 'WORKER' ? '/worker/dashboard' : '/employer/dashboard'}
              className="flex items-center gap-2 text-darkBase hover:text-primary transition-colors"
            >
              <User size={20} />
              <span>Dashboard</span>
            </Link>
            <button onClick={handleLogout} className="btn-secondary flex items-center gap-2 py-2 px-4 text-sm">
              <LogOut size={16} /> Logout
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn-primary py-2 px-6 text-sm">Login / Register</Link>
        )}
      </nav>

      <button className="md:hidden p-2 text-darkBase">
        <Menu size={24} />
      </button>
    </header>
  );
};

export default Navbar;
