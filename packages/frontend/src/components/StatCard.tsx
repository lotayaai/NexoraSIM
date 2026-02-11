import React, { ReactNode } from 'react';

interface StatCardProps {
  icon: ReactNode;
  title: string;
  value: string | number;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, color, trend }) => {
  const colorClasses: Record<string, { bg: string; icon: string }> = {
    'bg-blue': { bg: 'bg-blue-50', icon: 'text-blue-600' },
    'bg-purple': { bg: 'bg-purple-50', icon: 'text-purple-600' },
    'bg-green': { bg: 'bg-green-50', icon: 'text-green-600' },
    'bg-yellow': { bg: 'bg-yellow-50', icon: 'text-yellow-600' },
    'bg-red': { bg: 'bg-red-50', icon: 'text-red-600' },
  };

  const colorClass = colorClasses[color] || colorClasses['bg-blue'];

  return (
    <div className={`${colorClass.bg} rounded-lg p-6 border border-gray-200`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className={`text-sm mt-2 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}% from last month
            </p>
          )}
        </div>
        <div className={`${colorClass.icon} p-3 rounded-lg`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
