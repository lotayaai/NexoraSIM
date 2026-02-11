import React, { useEffect, useState } from 'react';
import { User } from '@nexorasim/shared';
import AdminDashboard from '../components/dashboards/AdminDashboard';
import ResellerDashboard from '../components/dashboards/ResellerDashboard';
import UserDashboard from '../components/dashboards/UserDashboard';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const renderDashboard = () => {
    switch (user.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'reseller':
        return <ResellerDashboard />;
      case 'user':
        return <UserDashboard />;
      default:
        return <UserDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderDashboard()}
      </div>
    </div>
  );
};

export default Dashboard;
