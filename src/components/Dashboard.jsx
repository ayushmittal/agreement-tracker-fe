import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { agreementAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await agreementAPI.getDashboardStats();
      setStats(response.data);
    } catch (err) {
      setError('Failed to load dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  const statusCards = [
    {
      status: 'red',
      title: 'Critical',
      subtitle: '0-15 days left',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      emoji: '🔴'
    },
    {
      status: 'yellow',
      title: 'Urgent',
      subtitle: '16-30 days left',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800',
      emoji: '🟡'
    },
    {
      status: 'green',
      title: 'Early Warning',
      subtitle: '31-60 days left',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      emoji: '🟢'
    },
    {
      status: 'gray',
      title: 'Safe',
      subtitle: '>60 days left',
      bgColor: 'bg-gray-50',
      borderColor: 'border-gray-200',
      textColor: 'text-gray-800',
      emoji: '⚪'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <img src="/onmove.png" alt="OnMove" className="h-8 w-auto mr-3" />
              <h1 className="text-xl font-bold text-gray-900">Agreement Tracker</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user?.username} ({user?.role})
              </span>
              <button
                onClick={() => navigate('/agreements')}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                View Agreements
              </button>
              <button
                onClick={() => navigate('/upload')}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
              >
                Upload Agreement
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="mt-1 text-sm text-gray-600">
            Track and manage your agreements based on expiry status
          </p>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Agreements</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.total || 0}</p>
            </div>
            <div className="text-4xl">📄</div>
          </div>
        </div>

        {/* Status Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statusCards.map((card) => (
            <div
              key={card.status}
              className={`${card.bgColor} ${card.borderColor} border-2 rounded-lg shadow-sm p-6 cursor-pointer hover:shadow-md transition-shadow`}
              onClick={() => navigate('/agreements', { state: { filterStatus: card.status } })}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-semibold ${card.textColor}`}>
                  {card.title}
                </h3>
                <span className="text-2xl">{card.emoji}</span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{card.subtitle}</p>
              <p className={`text-4xl font-bold ${card.textColor}`}>
                {stats?.status_counts[card.status] || 0}
              </p>
              
              {/* Show sample agreements */}
              {stats?.agreements_by_status[card.status]?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs font-medium text-gray-700 mb-2">Recent:</p>
                  {stats.agreements_by_status[card.status].slice(0, 2).map((agreement) => (
                    <div key={agreement.id} className="text-xs text-gray-600 mb-1">
                      • {agreement.agreement_name}
                      <span className="text-gray-500">
                        {' '}({agreement.days_remaining} days)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
