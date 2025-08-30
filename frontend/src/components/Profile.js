import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Profile = ({ user, onLogout }) => {
  const [profile, setProfile] = useState(null);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    username: '',
    location: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API}/user/profile`);
      setProfile(response.data.user);
      setRecentIncidents(response.data.recent_incidents || []);
      setEditData({
        username: response.data.user.username,
        location: response.data.user.location || ''
      });
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      await axios.put(`${API}/user/profile`, editData);
      await fetchProfile();
      setEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getBadgeInfo = (badgeId) => {
    const badgeMap = {
      first_reporter: { name: 'First Reporter', icon: '🏆', desc: 'First report submitted' },
      active_guardian: { name: 'Active Guardian', icon: '🛡️', desc: '5 reports submitted' },
      environmental_hero: { name: 'Environmental Hero', icon: '🌱', desc: '10 reports submitted' },
      mangrove_protector: { name: 'Mangrove Protector', icon: '🌳', desc: '25 reports submitted' },
      century_reporter: { name: 'Century Reporter', icon: '💯', desc: '100 points earned' },
      conservation_champion: { name: 'Conservation Champion', icon: '👑', desc: '500 points earned' }
    };
    return badgeMap[badgeId] || { name: 'Unknown Badge', icon: '🏅', desc: 'Achievement unlocked' };
  };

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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  if (loading && !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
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
              <h1 className="text-2xl font-bold">My Profile</h1>
              <p className="text-emerald-100 mt-1">Conservation stats & achievements</p>
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className="bg-emerald-500 hover:bg-emerald-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Profile Info */}
        <div className="card">
          {editing ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">✏️ Edit Profile</h3>
              
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-input"
                  value={editData.username}
                  onChange={(e) => setEditData({...editData, username: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Miami, FL"
                  value={editData.location}
                  onChange={(e) => setEditData({...editData, location: e.target.value})}
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={handleUpdateProfile}
                  disabled={loading}
                  className="btn-primary flex-1"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {profile?.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{profile?.username}</h3>
                  <p className="text-gray-600">{profile?.email}</p>
                  {profile?.location && (
                    <p className="text-sm text-gray-500 mt-1">📍 {profile.location}</p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Member since {formatDate(profile?.created_at)}</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  profile?.role === 'authority' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                }`}>
                  {profile?.role === 'authority' ? 'Government Authority' : 'Community Member'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Conservation Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Conservation Impact</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-emerald-50 rounded-lg">
              <div className="text-2xl font-bold text-emerald-600">{profile?.points || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Points Earned</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{profile?.reports_count || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Reports Made</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{profile?.trees_protected || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Trees Protected</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{profile?.area_monitored?.toFixed(1) || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Hectares Monitored</div>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🏅 Achievements ({profile?.badges?.length || 0})</h3>
          {profile?.badges?.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {profile.badges.map((badgeId) => {
                const badge = getBadgeInfo(badgeId);
                return (
                  <div
                    key={badgeId}
                    className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-3 text-center"
                  >
                    <div className="text-2xl mb-2">{badge.icon}</div>
                    <p className="text-sm font-medium text-gray-900">{badge.name}</p>
                    <p className="text-xs text-gray-600 mt-1">{badge.desc}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <div className="text-4xl mb-2">🌟</div>
              <p className="text-sm">No badges earned yet</p>
              <p className="text-xs mt-1">Start reporting to earn your first achievement!</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📱 Recent Reports</h3>
          {recentIncidents.length > 0 ? (
            <div className="space-y-3">
              {recentIncidents.map((incident) => (
                <div key={incident.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl">
                    {getIncidentTypeEmoji(incident.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {incident.title}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                      <span>{formatTimeAgo(incident.reported_at)}</span>
                      <span>•</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        incident.status === 'verified' ? 'bg-green-100 text-green-700' :
                        incident.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {incident.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <div className="text-4xl mb-2">📱</div>
              <p className="text-sm">No reports yet</p>
              <p className="text-xs mt-1">Make your first report to start protecting mangroves!</p>
            </div>
          )}
        </div>

        {/* Account Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">⚙️ Account Settings</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Account Type</p>
                <p className="text-xs text-gray-600">
                  {profile?.role === 'authority' ? 'Government Authority Account' : 'Community Member Account'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Last Active</p>
                <p className="text-xs text-gray-600">{formatDate(profile?.last_active)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <div className="card">
          <button
            onClick={onLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
          >
            🚪 Sign Out
          </button>
          <p className="text-xs text-gray-500 text-center mt-2">
            You'll need to sign in again to continue protecting mangroves
          </p>
        </div>

        {/* Conservation Tip */}
        <div className="card bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
          <h3 className="font-semibold mb-2">🌱 Conservation Tip</h3>
          <p className="text-emerald-100 text-sm">
            Mangroves are among the most productive ecosystems on Earth. 
            Your vigilance helps preserve these vital coastal guardians for future generations!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;