import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Leaderboard = ({ user }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [badges, setBadges] = useState([]);
  const [period, setPeriod] = useState('all');
  const [activeTab, setActiveTab] = useState('rankings');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
    fetchBadges();
  }, [period]);

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`${API}/leaderboard?period=${period}`);
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBadges = async () => {
    try {
      const response = await axios.get(`${API}/badges`);
      setBadges(response.data);
    } catch (error) {
      console.error('Failed to fetch badges:', error);
    }
  };

  const getRankEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '🏆';
  };

  const getCurrentUserRank = () => {
    const currentUser = leaderboard.find(entry => entry.user_id === user?.id);
    return currentUser ? currentUser.rank : null;
  };

  const getCurrentUserEntry = () => {
    return leaderboard.find(entry => entry.user_id === user?.id);
  };

  const getUserBadges = () => {
    if (!user?.badges) return [];
    return badges.filter(badge => user.badges.includes(badge.id));
  };

  const periods = [
    { value: 'all', label: 'All Time', icon: '🌟' },
    { value: 'monthly', label: 'Monthly', icon: '📅' },
    { value: 'weekly', label: 'Weekly', icon: '🗓️' },
    { value: 'daily', label: 'Daily', icon: '📊' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
        <div className="px-4 py-6">
          <h1 className="text-2xl font-bold text-center mb-2">🏆 Leaderboard</h1>
          <p className="text-center text-yellow-100">
            Compete and protect together!
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-4 py-2">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('rankings')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'rankings'
                ? 'bg-yellow-100 text-yellow-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            🏆 Rankings
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'badges'
                ? 'bg-yellow-100 text-yellow-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            🏅 My Badges
          </button>
        </div>
      </div>

      {activeTab === 'rankings' && (
        <>
          {/* Period Filter */}
          <div className="bg-white border-b border-gray-200 px-2 py-2">
            <div className="flex space-x-1 overflow-x-auto">
              {periods.map((periodOption) => (
                <button
                  key={periodOption.value}
                  onClick={() => setPeriod(periodOption.value)}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    period === periodOption.value
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span>{periodOption.icon}</span>
                  <span>{periodOption.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Current User Position */}
          {getCurrentUserEntry() && (
            <div className="px-4 py-4">
              <div className="card bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{getRankEmoji(getCurrentUserRank())}</div>
                    <div>
                      <p className="font-semibold">Your Rank</p>
                      <p className="text-emerald-100">#{getCurrentUserRank()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{getCurrentUserEntry().points}</p>
                    <p className="text-emerald-100 text-sm">points</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Top 3 Podium */}
          {leaderboard.length >= 3 && (
            <div className="px-4 py-4">
              <div className="card">
                <h3 className="text-lg font-semibold text-center mb-4">🏆 Top Protectors</h3>
                <div className="flex items-end justify-center space-x-4">
                  {/* Second Place */}
                  <div className="text-center">
                    <div className="bg-gray-300 text-gray-800 w-16 h-12 rounded-t-lg flex items-center justify-center font-bold">
                      2
                    </div>
                    <div className="bg-gray-100 p-3 rounded-lg mt-1">
                      <div className="text-2xl mb-1">🥈</div>
                      <p className="text-xs font-medium text-gray-900 truncate">
                        {leaderboard[1]?.username}
                      </p>
                      <p className="text-xs text-gray-600">
                        {leaderboard[1]?.points} pts
                      </p>
                    </div>
                  </div>

                  {/* First Place */}
                  <div className="text-center -mt-4">
                    <div className="bg-yellow-400 text-yellow-900 w-20 h-16 rounded-t-lg flex items-center justify-center font-bold text-lg">
                      1
                    </div>
                    <div className="bg-yellow-100 p-4 rounded-lg mt-1">
                      <div className="text-3xl mb-1">🥇</div>
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {leaderboard[0]?.username}
                      </p>
                      <p className="text-sm text-gray-600">
                        {leaderboard[0]?.points} pts
                      </p>
                    </div>
                  </div>

                  {/* Third Place */}
                  <div className="text-center">
                    <div className="bg-amber-600 text-amber-100 w-16 h-10 rounded-t-lg flex items-center justify-center font-bold">
                      3
                    </div>
                    <div className="bg-amber-100 p-3 rounded-lg mt-1">
                      <div className="text-2xl mb-1">🥉</div>
                      <p className="text-xs font-medium text-gray-900 truncate">
                        {leaderboard[2]?.username}
                      </p>
                      <p className="text-xs text-gray-600">
                        {leaderboard[2]?.points} pts
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Full Rankings */}
          <div className="px-4 space-y-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">📊 Full Rankings</h3>
            {leaderboard.map((entry) => (
              <div
                key={entry.user_id}
                className={`card transition-all ${
                  entry.user_id === user?.id
                    ? 'border-2 border-emerald-500 bg-emerald-50'
                    : 'hover:shadow-md'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0 text-center">
                    <div className="text-xl">{getRankEmoji(entry.rank)}</div>
                    <div className="text-sm font-bold text-gray-900">#{entry.rank}</div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {entry.username}
                          {entry.user_id === user?.id && (
                            <span className="ml-2 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                              You
                            </span>
                          )}
                        </p>
                        <div className="flex items-center space-x-3 text-xs text-gray-500 mt-1">
                          <span>📊 {entry.reports_count} reports</span>
                          <span>🏅 {entry.badges_count} badges</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{entry.points}</p>
                        <p className="text-xs text-gray-500">points</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {leaderboard.length === 0 && (
              <div className="card text-center py-8">
                <div className="text-4xl mb-2">🏆</div>
                <p className="text-gray-600">No rankings available</p>
                <p className="text-sm text-gray-500 mt-1">
                  Start reporting to earn your first points!
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'badges' && (
        <div className="px-4 py-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🏅 Your Achievements</h3>
          
          {/* Earned Badges */}
          <div className="card mb-6">
            <h4 className="font-medium text-gray-900 mb-3">✨ Earned Badges ({getUserBadges().length})</h4>
            {getUserBadges().length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {getUserBadges().map((badge) => (
                  <div
                    key={badge.id}
                    className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-3 text-center"
                  >
                    <div className="text-2xl mb-2">{badge.icon}</div>
                    <p className="text-sm font-medium text-gray-900">{badge.name}</p>
                    <p className="text-xs text-gray-600 mt-1">{badge.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <div className="text-3xl mb-2">🌟</div>
                <p className="text-sm">No badges earned yet</p>
                <p className="text-xs mt-1">Start reporting to earn your first badge!</p>
              </div>
            )}
          </div>

          {/* All Available Badges */}
          <div className="card">
            <h4 className="font-medium text-gray-900 mb-3">🎯 All Badges</h4>
            <div className="space-y-3">
              {badges.map((badge) => {
                const isEarned = user?.badges?.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3 rounded-lg border ${
                      isEarned
                        ? 'bg-green-50 border-green-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`text-2xl ${isEarned ? '' : 'grayscale'}`}>
                        {badge.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium text-gray-900">{badge.name}</p>
                          {isEarned && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                              ✓ Earned
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{badge.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Requirement: {badge.requirement} {badge.category}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progress Tip */}
          <div className="card bg-gradient-to-r from-emerald-500 to-teal-500 text-white mt-6">
            <h4 className="font-semibold mb-2">💪 Keep Going!</h4>
            <p className="text-emerald-100 text-sm">
              Every report counts towards protecting our mangrove ecosystems. 
              The more you contribute, the more badges you'll earn!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;