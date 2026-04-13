import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!identifier || !password) {
      setError('Please enter your email/phone and password');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        identifier,
        password
      };

      const res = await api.post('/auth/login', payload);
      
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === 'WORKER' ? '/worker/dashboard' : '/employer/dashboard');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center bg-surface py-12 px-4 sm:px-6 relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-3xl -z-10 text-primary pointer-events-none"></div>

      <div className="card-industrial w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-display font-bold mb-2">Welcome Back</h2>
          <p className="text-stone-500 font-medium">Log in to your Outkar account</p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700 text-sm font-bold">{error}</p>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-darkBase mb-2">Email Address or Mobile Number</label>
            <input
              type="text"
              name="identifier"
              className="input-industrial"
              placeholder="e.g. ramesh@example.com or 9876543210"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoFocus
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-darkBase mb-2">Password</label>
            <input
              type="password"
              name="password"
              className="input-industrial"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn-primary w-full flex justify-center py-4"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-stone-500 font-medium text-sm">
            Don't have an account yet?{' '}
            <Link to="/register" className="text-primary font-bold hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
