import React, { useEffect, useState } from 'react';
import { Users, Share2, CreditCard, TrendingUp } from 'lucide-react';
import { ApiClient, ResellerDashboard as ResellerDashboardType } from '@nexorasim/shared';
import StatCard from '../StatCard';

const ResellerDashboard: React.FC = () => {
  const [dashboard, setDashboard] = useState<ResellerDashboardType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await ApiClient.getResellerDashboard();
      setDashboard(response.data);
    } catch (err) {
      setError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Reseller Dashboard</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<Users className="w-8 h-8" />}
          title="Total Customers"
          value={dashboard?.totalCustomers.toString() || '0'}
          color="bg-blue"
        />
        <StatCard
          icon={<Share2 className="w-8 h-8" />}
          title="Total eSIMs"
          value={dashboard?.totalEsims.toString() || '0'}
          color="bg-purple"
        />
        <StatCard
          icon={<TrendingUp className="w-8 h-8" />}
          title="Active eSIMs"
          value={dashboard?.activeEsims.toString() || '0'}
          color="bg-green"
        />
        <StatCard
          icon={<CreditCard className="w-8 h-8" />}
          title="Total Sales"
          value={`${dashboard?.currency} ${dashboard?.totalSales.toLocaleString() || '0'}`}
          color="bg-yellow"
        />
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left">
            <h3 className="font-semibold text-gray-900">Manage Customers</h3>
            <p className="text-sm text-gray-600">View and manage your customers</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left">
            <h3 className="font-semibold text-gray-900">View eSIMs</h3>
            <p className="text-sm text-gray-600">Monitor your distributed eSIMs</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left">
            <h3 className="font-semibold text-gray-900">Sales Report</h3>
            <p className="text-sm text-gray-600">Check your sales and commission</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left">
            <h3 className="font-semibold text-gray-900">Wallet & Commission</h3>
            <p className="text-sm text-gray-600">View your earnings and withdrawals</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResellerDashboard;
