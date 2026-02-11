import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { ApiClient } from '@nexorasim/shared';

interface LoginProps {
  onLogin: (token: string, userData: any) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await ApiClient.signin(email, password);
      
      if (response.data) {
        // In a real application, the backend would return a JWT token
        const token = response.data.token || response.data.uid;
        onLogin(token, response.data);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Mock login for demo
  const handleMockLogin = async (mockUser: { email: string; password: string }) => {
    setLoading(true);
    try {
      const response = await ApiClient.signin(mockUser.email, mockUser.password);
      const token = response.data.token || response.data.uid;
      onLogin(token, response.data);
      navigate('/dashboard');
    } catch (err) {
      setError('Mock login failed. Ensure the backend is running and accounts are created.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">NexoraSIM</h1>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Sign In</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="my-6 border-t border-gray-200"></div>

          <div className="space-y-2 mb-6">
            <p className="text-sm text-gray-600 font-medium">Demo Accounts:</p>
            <button
              onClick={() => handleMockLogin({ email: 'admin@nexorasim.com', password: 'Admin@123456' })}
              disabled={loading}
              className="w-full text-left p-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-sm transition"
            >
              <div className="font-medium text-indigo-900">Admin</div>
              <div className="text-indigo-700">admin@nexorasim.com</div>
            </button>
            <button
              onClick={() => handleMockLogin({ email: 'reseller@nexorasim.com', password: 'Reseller@123456' })}
              disabled={loading}
              className="w-full text-left p-3 bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg text-sm transition"
            >
              <div className="font-medium text-green-900">Reseller</div>
              <div className="text-green-700">reseller@nexorasim.com</div>
            </button>
            <button
              onClick={() => handleMockLogin({ email: 'user@nexorasim.com', password: 'User@123456' })}
              disabled={loading}
              className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-sm transition"
            >
              <div className="font-medium text-blue-900">User</div>
              <div className="text-blue-700">user@nexorasim.com</div>
            </button>
          </div>

          <p className="text-center text-gray-600">
            Don't have an account?{' '}
            <Link to="/signup" className="text-blue-600 hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
