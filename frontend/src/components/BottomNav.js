import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const BottomNav = ({ user }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: '/', icon: '🏠', label: 'Home', key: 'home' },
    { path: '/report', icon: '📱', label: 'Report', key: 'report' },
    { path: '/map', icon: '🗺️', label: 'Map', key: 'map' },
    { path: '/leaderboard', icon: '🏆', label: 'Ranks', key: 'leaderboard' },
    { path: '/profile', icon: '👤', label: 'Profile', key: 'profile' },
  ];

  // Add authority dashboard for authorities
  if (user?.role === 'authority' || user?.role === 'admin') {
    navItems.splice(4, 0, { path: '/authority', icon: '📊', label: 'Authority', key: 'authority' });
  }

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-1 safe-area-bottom">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center min-w-0 flex-1 py-2 px-1 text-xs font-medium rounded-lg transition-all duration-200 ${
              isActive(item.path)
                ? 'text-emerald-600 bg-emerald-50 scale-105'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span className={`text-lg mb-1 transition-transform duration-200 ${
              isActive(item.path) ? 'scale-110' : ''
            }`}>
              {item.icon}
            </span>
            <span className="truncate w-full text-center leading-none">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default BottomNav;