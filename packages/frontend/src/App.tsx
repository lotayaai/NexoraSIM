import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ApiClient } from '@nexorasim/shared';
import Navigation from './components/Navigation';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import ErrorBoundary from './components/ErrorBoundary';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';
import ServerError from './pages/ServerError';
import MaintenancePage from './pages/MaintenancePage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    // Initialize API client
    const token = localStorage.getItem('authToken');
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

    ApiClient.initialize(apiUrl, token || undefined);

    // Check authentication status
    if (token) {
      checkAuthStatus();
    } else {
      setLoading(false);
    }

    // Check maintenance mode
    checkMaintenanceMode();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await ApiClient.getUserProfile();
      if (response.data) {
        setUser(response.data);
        setIsAuthenticated(true);
      }
    } catch (error) {
      localStorage.removeItem('authToken');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const checkMaintenanceMode = async () => {
    try {
      const response = await ApiClient.getSystemSettings();
      if (response.data?.maintenanceMode) {
        setMaintenanceMode(true);
      }
    } catch (error) {
      // Ignore errors
    }
  };

  const handleLogin = (token: string, userData: any) => {
    localStorage.setItem('authToken', token);
    ApiClient.setAuthToken(token);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    ApiClient.clearAuthToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (maintenanceMode && !isAuthenticated) {
    return <MaintenancePage />;
  }

  return (
    <ErrorBoundary>
      <Router>
        {isAuthenticated && <Navigation user={user} onLogout={handleLogout} />}
        <Routes>
          {/* Public routes */}
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />}
          />
          <Route
            path="/signup"
            element={isAuthenticated ? <Navigate to="/dashboard" /> : <Signup onSignup={handleLogin} />}
          />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={isAuthenticated ? <Dashboard user={user} /> : <Navigate to="/login" />}
          />

          {/* Error pages */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/error" element={<ServerError />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
