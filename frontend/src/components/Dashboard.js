import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API}/stats/dashboard`);
      setStats(response.data);
      setRecentActivity(response.data.recent_activity || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Report Incident',
      icon: '📱',
      color: 'bg-red-500',
      action: () => navigate('/report'),
      description: 'Report illegal activities'
    },
    {
      title: 'View Map',
      icon: '🗺️',
      color: 'bg-blue-500',
      action: () => navigate('/map'),
      description: 'See incidents nearby'
    },
    {
      title: 'Leaderboard',
      icon: '🏆',
      color: 'bg-yellow-500',
      action: () => navigate('/leaderboard'),
      description: 'Check your ranking'
    },
    {
      title: 'My Profile',
      icon: '👤',
      color: 'bg-purple-500',
      action: () => navigate('/profile'),
      description: 'View achievements'
    }
  ];

  const getIncidentTypeEmoji = (type) => {
    const emojis = {
      illegal_cutting: '🪓',
      pollution: '🏭',
      land_reclamation: '🏗️',
      dumping: '🗑️',
      other: '⚠️'
    };
    return emojis[type] || '⚠️';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    };
    return colors[severity] || colors.low;
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Welcome, {user?.username}!</h1>
              <p className="text-emerald-100 mt-1">Keep protecting our mangroves 🌱</p>
            </div>
            <img
              src="https://customer-assets.emergentagent.com/job_d672314f-b9ec-4670-93d3-d3784a48c8f7/artifacts/ufgfh0pw_image%20%282%29.png"
              alt="Mangrove Watch"
              className="h-12 w-12 rounded-lg bg-white p-1"
            />
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card text-center bounce-in" style={{animationDelay: '0.1s'}}>
            <div className="text-2xl font-bold text-emerald-600">
              {stats?.user_stats?.points || 0}
            </div>
            <div className="text-sm text-gray-600 mt-1">Points Earned</div>
          </div>
          <div className="card text-center bounce-in" style={{animationDelay: '0.2s'}}>
            <div className="text-2xl font-bold text-blue-600">
              {stats?.user_stats?.reports_count || 0}
            </div>
            <div className="text-sm text-gray-600 mt-1">Reports Made</div>
          </div>
          <div className="card text-center bounce-in" style={{animationDelay: '0.3s'}}>
            <div className="text-2xl font-bold text-green-600">
              {stats?.user_stats?.trees_protected || 0}
            </div>
            <div className="text-sm text-gray-600 mt-1">Trees Protected</div>
          </div>
          <div className="card text-center bounce-in" style={{animationDelay: '0.4s'}}>
            <div className="text-2xl font-bold text-purple-600">
              {stats?.user_stats?.badges_count || 0}
            </div>
            <div className="text-sm text-gray-600 mt-1">Badges Earned</div>
          </div>
        </div>

        {/* Global Impact */}
        <div className="card fade-in">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🌍 Global Impact</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Users</span>
              <span className="font-semibold text-gray-900">
                {stats?.global_stats?.total_users || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Reports</span>
              <span className="font-semibold text-gray-900">
                {stats?.global_stats?.total_incidents || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Protection Rate</span>
              <span className="font-semibold text-emerald-600">
                {stats?.global_stats?.protection_rate?.toFixed(1) || 0}%
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card fade-in">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">⚡ Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={action.action}
                className="p-4 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200 text-left group"
              >
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${action.color} text-white text-lg mb-2 group-hover:scale-110 transition-transform`}>
                  {action.icon}
                </div>
                <div className="font-semibold text-gray-900 text-sm">{action.title}</div>
                <div className="text-xs text-gray-500 mt-1">{action.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card fade-in">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Recent Activity</h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((incident, index) => (
                <div key={incident.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl">
                    {getIncidentTypeEmoji(incident.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {incident.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatTimeAgo(incident.reported_at)}
                    </p>
                  </div>
                  <div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(incident.severity)}`}>
                      {incident.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🌱</div>
              <p className="text-sm">No recent activity</p>
              <p className="text-xs mt-1">Start by reporting your first incident!</p>
            </div>
          )}
        </div>

        {/* Environmental Tip */}
        <div className="card bg-gradient-to-r from-emerald-500 to-teal-500 text-white fade-in">
          <h3 className="text-lg font-semibold mb-2">💡 Conservation Tip</h3>
          <p className="text-emerald-100">
            Mangroves can store up to 10 times more carbon than terrestrial forests! 
            Every report helps protect these critical ecosystems.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;