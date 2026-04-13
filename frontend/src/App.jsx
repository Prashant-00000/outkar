import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import SocketManager from './components/common/SocketManager';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import WorkerDashboard from './pages/WorkerDashboard';
import WorkerProfilePage from './pages/WorkerProfilePage';
import EmployerDashboard from './pages/EmployerDashboard';
import PostJobPage from './pages/PostJobPage';
import JobListingPage from './pages/JobListingPage';
import JobDetailPage from './pages/JobDetailPage';
import ApplicationManagementPage from './pages/ApplicationManagementPage';
import WorkerListingPage from './pages/WorkerListingPage';

// Stub pages while generating components
const NotFound = () => <div className="p-8">404 - Not Found</div>;

function App() {
  return (
    <AuthProvider>
      <SocketManager>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col font-body">
            <Navbar />

            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/worker/dashboard" element={<WorkerDashboard />} />
                <Route path="/workers" element={<WorkerListingPage />} />
                <Route path="/workers/:id" element={<WorkerProfilePage />} />
                <Route path="/employer/dashboard" element={<EmployerDashboard />} />
                <Route path="/employer/jobs/new" element={<PostJobPage />} />
                <Route path="/employer/jobs/:id/applications" element={<ApplicationManagementPage />} />
                <Route path="/jobs" element={<JobListingPage />} />
                <Route path="/jobs/:id" element={<JobDetailPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            
            <Footer />
          </div>
        </BrowserRouter>
      </SocketManager>
    </AuthProvider>
  );
}

export default App;
