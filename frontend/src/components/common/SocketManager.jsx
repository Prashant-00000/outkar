import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { io } from 'socket.io-client';
import toast, { Toaster } from 'react-hot-toast';

const SocketManager = ({ children }) => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Connect to backend
    const socketUrl = import.meta.env.VITE_API_URL 
      ? import.meta.env.VITE_API_URL.replace('/api', '') 
      : 'http://localhost:5000';
    
    const socket = io(socketUrl);

    // Join my personal room
    socket.emit('join', user.id);

    // Watch for job requests
    socket.on('new_job_request', (data) => {
      toast.success(data.message || 'New job application received!', {
        duration: 5000,
        icon: '💼',
      });
    });

    // Watch for application status updates
    socket.on('application_status_changed', (data) => {
      toast.success(data.message || `Application status changed to ${data.status}`, {
        duration: 5000,
      });
    });

    // Watch for verification status updates
    socket.on('verification_status_updated', (data) => {
      if (data.status === 'VERIFIED') {
        toast.success('Your profile has been VERIFIED ✅!', { duration: 6000 });
      } else if (data.status === 'REJECTED') {
        toast.error('Your verification ID was rejected ❌.', { duration: 6000 });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  return (
    <>
      <Toaster position="top-right" />
      {children}
    </>
  );
};

export default SocketManager;
