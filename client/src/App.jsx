import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import About from './pages/About';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import SeekerDashboard from './pages/SeekerDashboard';
import SavedJobs from './pages/SavedJobs';
import MyApplications from './pages/MyApplications';
import JobHistory from './pages/JobHistory';
import EmployerDashboard from './pages/EmployerDashboard';
import Profile from './pages/Profile';
import CompanyDetails from './pages/CompanyDetails';
import Notifications from './pages/Notifications';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-[#FAFAFA] font-sans antialiased text-slate-900 selection:bg-blue-600 selection:text-white">
          {/* Global Toast Alerts */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#0F172A',
                color: '#FFFFFF',
                borderRadius: '16px',
                fontSize: '14px',
                padding: '12px 20px',
              },
            }}
          />

          {/* Sticky Slayed Navbar */}
          <Navbar />

          {/* Main Page Content */}
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/companies/:id" element={<CompanyDetails />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <JobHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seeker/dashboard"
                element={
                  <ProtectedRoute allowedRole="seeker">
                    <SeekerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seeker/saved-jobs"
                element={
                  <ProtectedRoute allowedRole="seeker">
                    <SavedJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seeker/applications"
                element={
                  <ProtectedRoute allowedRole="seeker">
                    <MyApplications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/dashboard"
                element={
                  <ProtectedRoute allowedRole="employer">
                    <EmployerDashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>

          {/* Minimalist Footer */}
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}
