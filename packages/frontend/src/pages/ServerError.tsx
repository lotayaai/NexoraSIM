import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const ServerError: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <AlertTriangle className="w-20 h-20 text-yellow-600 mx-auto mb-4" />
        <div className="text-6xl font-bold text-gray-900 mb-4">500</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Server Error</h1>
        <p className="text-gray-600 mb-8">Something went wrong on our end. Please try again later.</p>
        <Link
          to="/"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg inline-block"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default ServerError;
