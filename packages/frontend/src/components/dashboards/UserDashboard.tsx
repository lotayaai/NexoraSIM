import React, { useEffect, useState } from 'react';
import { Wallet, Share2, TrendingUp } from 'lucide-react';
import { ApiClient } from '@nexorasim/shared';
import StatCard from '../StatCard';

const UserDashboard: React.FC = () => {
  const [wallet, setWallet] = useState<any>(null);
  const [esims, setEsims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [walletRes, esimRes] = await Promise.all([
        ApiClient.getWalletBalance(),
        ApiClient.getMyEsims(),
      ]);
      setWallet(walletRes.data);
      setEsims(esimRes.data || []);
    } catch (err) {
      setError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  const activeEsims = esims.filter((e: any) => e.status === 'active').length;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          icon={<Wallet className="w-8 h-8" />}
          title="Wallet Balance"
          value={`${wallet?.currency || 'USD'} ${wallet?.balance?.toLocaleString() || '0'}`}
          color="bg-green"
        />
        <StatCard
          icon={<Share2 className="w-8 h-8" />}
          title="My eSIMs"
          value={esims.length.toString() || '0'}
          color="bg-blue"
        />
        <StatCard
          icon={<TrendingUp className="w-8 h-8" />}
          title="Active Plans"
          value={activeEsims.toString() || '0'}
          color="bg-purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition">
              <h3 className="font-semibold text-gray-900">Top Up Wallet</h3>
              <p className="text-sm text-gray-600">Add credit to your account</p>
            </button>
            <button className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition">
              <h3 className="font-semibold text-gray-900">Purchase Plan</h3>
              <p className="text-sm text-gray-600">Buy a new eSIM plan</p>
            </button>
            <button className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition">
              <h3 className="font-semibold text-gray-900">My eSIMs</h3>
              <p className="text-sm text-gray-600">View and manage your eSIMs</p>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Your eSIMs</h2>
          {esims.length === 0 ? (
            <p className="text-gray-600">You don't have any eSIMs yet. Purchase one to get started.</p>
          ) : (
            <div className="space-y-3">
              {esims.slice(0, 3).map((esim: any) => (
                <div key={esim.id} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-900">{esim.deviceType}</h3>
                      <p className="text-sm text-gray-600">{esim.esimId.substring(0, 8)}...</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      esim.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {esim.status}
                    </span>
                  </div>
                </div>
              ))}
              {esims.length > 3 && (
                <button className="w-full py-2 text-blue-600 hover:text-blue-700 font-medium">
                  View All eSIMs
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
