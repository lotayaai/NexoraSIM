import React from 'react';
import { Tool } from 'lucide-react';

const MaintenancePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <Tool className="w-20 h-20 text-blue-600 mx-auto mb-4 animate-spin" />
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Maintenance in Progress</h1>
        <p className="text-gray-600 mb-4">We're currently performing maintenance on our system.</p>
        <p className="text-gray-500 mb-8">Please check back in a few moments.</p>
        <div className="inline-block">
          <div className="text-sm text-gray-600">
            <div className="mb-2">Current Status: Maintenance Mode</div>
            <div>Last Updated: {new Date().toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenancePage;
