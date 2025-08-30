import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MapView = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchMapData();
  }, []);

  const fetchMapData = async () => {
    try {
      const response = await axios.get(`${API}/incidents/map`);
      setIncidents(response.data);
    } catch (error) {
      console.error('Failed to fetch map data:', error);
    } finally {
      setLoading(false);
    }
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

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'bg-green-500',
      medium: 'bg-yellow-500',
      high: 'bg-orange-500',
      critical: 'bg-red-500'
    };
    return colors[severity] || colors.low;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      verified: 'bg-green-100 text-green-800',
      investigating: 'bg-blue-100 text-blue-800',
      resolved: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || colors.pending;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredIncidents = incidents.filter(incident => {
    if (filter === 'all') return true;
    if (filter === 'recent') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return new Date(incident.reported_at) > oneWeekAgo;
    }
    return incident.type === filter;
  });

  const filterOptions = [
    { value: 'all', label: 'All Reports', icon: '🗺️' },
    { value: 'recent', label: 'Recent', icon: '🕒' },
    { value: 'illegal_cutting', label: 'Cutting', icon: '🪓' },
    { value: 'pollution', label: 'Pollution', icon: '🏭' },
    { value: 'dumping', label: 'Dumping', icon: '🗑️' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading map data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
        <h1 className="text-xl font-semibold text-gray-900">Incident Map</h1>
        <p className="text-sm text-gray-500 mt-1">{filteredIncidents.length} incidents found</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white border-b border-gray-200 px-2 py-2">
        <div className="flex space-x-1 overflow-x-auto">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                filter === option.value
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{option.icon}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Map Placeholder (In a real app, this would be an actual map) */}
      <div className="bg-white mx-4 my-4 rounded-xl overflow-hidden border border-gray-200">
        <div className="bg-gradient-to-br from-emerald-100 to-blue-100 h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">🗺️</div>
            <p className="text-gray-700 font-medium">Interactive Map View</p>
            <p className="text-sm text-gray-500 mt-1">
              {filteredIncidents.length} incidents plotted
            </p>
          </div>
        </div>
      </div>

      {/* Incidents List */}
      <div className="px-4 space-y-3">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">📍 Reported Incidents</h2>
        
        {filteredIncidents.length === 0 ? (
          <div className="card text-center py-8">
            <div className="text-4xl mb-2">🌱</div>
            <p className="text-gray-600">No incidents found</p>
            <p className="text-sm text-gray-500 mt-1">
              Try adjusting your filter or check back later
            </p>
          </div>
        ) : (
          filteredIncidents.map((incident) => (
            <div
              key={incident.id}
              className="card hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedIncident(incident)}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg ${getSeverityColor(incident.severity)}`}>
                    {getIncidentTypeEmoji(incident.type)}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {incident.title}
                    </h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(incident.status)}`}>
                      {incident.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>📍 {incident.lat.toFixed(4)}, {incident.lng.toFixed(4)}</span>
                    <span>📅 {formatDate(incident.reported_at)}</span>
                  </div>
                  
                  <div className="mt-2 flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      incident.severity === 'low' ? 'bg-green-100 text-green-700' :
                      incident.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      incident.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {incident.severity} severity
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Incident Details Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50">
          <div className="bg-white rounded-t-2xl w-full max-w-md p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Incident Details</h3>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${getSeverityColor(selectedIncident.severity)}`}>
                  {getIncidentTypeEmoji(selectedIncident.type)}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{selectedIncident.title}</h4>
                  <p className="text-sm text-gray-500">{selectedIncident.type.replace('_', ' ').toUpperCase()}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Severity:</span>
                  <p className="font-medium capitalize">{selectedIncident.severity}</p>
                </div>
                <div>
                  <span className="text-gray-500">Status:</span>
                  <p className="font-medium capitalize">{selectedIncident.status}</p>
                </div>
                <div>
                  <span className="text-gray-500">Location:</span>
                  <p className="font-medium">{selectedIncident.lat.toFixed(4)}, {selectedIncident.lng.toFixed(4)}</p>
                </div>
                <div>
                  <span className="text-gray-500">Reported:</span>
                  <p className="font-medium">{formatDate(selectedIncident.reported_at)}</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => setSelectedIncident(null)}
                  className="btn-primary w-full"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="px-4 mt-6 mb-4">
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">🏷️ Severity Legend</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Low</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Medium</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span>High</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Critical</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;