import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AuthorityDashboard = () => {
  const [stats, setStats] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedIncident, setSelectedIncident] = useState(null);

  useEffect(() => {
    fetchAuthorityStats();
    fetchIncidents();
  }, []);

  const fetchAuthorityStats = async () => {
    try {
      const response = await axios.get(`${API}/stats/authority`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch authority stats:', error);
    }
  };

  const fetchIncidents = async () => {
    try {
      const response = await axios.get(`${API}/incidents?limit=50`);
      setIncidents(response.data.incidents);
    } catch (error) {
      console.error('Failed to fetch incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const verifyIncident = async (incidentId, verified = true) => {
    try {
      await axios.put(`${API}/incidents/${incidentId}/verify`, { verified });
      await fetchIncidents();
      await fetchAuthorityStats();
      setSelectedIncident(null);
      alert(`Incident ${verified ? 'verified' : 'marked as pending'} successfully!`);
    } catch (error) {
      console.error('Failed to verify incident:', error);
      alert('Failed to update incident status.');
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
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const pendingIncidents = incidents.filter(i => i.status === 'pending');
  const verifiedIncidents = incidents.filter(i => i.status === 'verified');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading authority dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="px-4 py-6">
          <h1 className="text-2xl font-bold">🏛️ Authority Dashboard</h1>
          <p className="text-blue-100 mt-1">Environmental Protection Control Center</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-4 py-2">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'overview'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('incidents')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'incidents'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            📋 Incidents ({pendingIncidents.length})
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="px-4 py-6 space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card text-center bg-gradient-to-br from-red-50 to-red-100">
              <div className="text-2xl font-bold text-red-600">
                {stats?.incident_stats?.pending || 0}
              </div>
              <div className="text-sm text-red-700 mt-1">Pending Review</div>
            </div>
            <div className="card text-center bg-gradient-to-br from-green-50 to-green-100">
              <div className="text-2xl font-bold text-green-600">
                {stats?.incident_stats?.verified || 0}
              </div>
              <div className="text-sm text-green-700 mt-1">Verified</div>
            </div>
            <div className="card text-center bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="text-2xl font-bold text-blue-600">
                {stats?.incident_stats?.total || 0}
              </div>
              <div className="text-sm text-blue-700 mt-1">Total Reports</div>
            </div>
            <div className="card text-center bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="text-2xl font-bold text-purple-600">
                {stats?.active_users || 0}
              </div>
              <div className="text-sm text-purple-700 mt-1">Active Users</div>
            </div>
          </div>

          {/* Response Rate */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Response Metrics</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Response Rate</span>
                  <span className="font-semibold text-gray-900">
                    {stats?.response_rate?.toFixed(1) || 0}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill bg-gradient-to-r from-green-500 to-emerald-500" 
                    style={{ width: `${stats?.response_rate || 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Resolved Cases</span>
                  <p className="font-semibold text-gray-900">
                    {stats?.incident_stats?.resolved || 0}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Under Investigation</span>
                  <p className="font-semibold text-gray-900">
                    {stats?.incident_stats?.investigating || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Incident Types Distribution */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">🔍 Incident Categories</h3>
            <div className="space-y-3">
              {Object.entries(stats?.incident_types || {}).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getIncidentTypeEmoji(type)}</span>
                    <span className="text-sm text-gray-700 capitalize">
                      {type.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Severity Distribution */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">⚠️ Severity Levels</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(stats?.severity_distribution || {}).map(([severity, count]) => (
                <div key={severity} className="p-3 rounded-lg border">
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-2 ${getSeverityColor(severity)}`}>
                    {severity.toUpperCase()}
                  </div>
                  <p className="text-xl font-bold text-gray-900">{count}</p>
                  <p className="text-xs text-gray-500">incidents</p>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Trends */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Recent Trends</h3>
            <div className="space-y-3">
              {stats?.monthly_trends?.map((month, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{month.month}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${Math.min((month.count / Math.max(...stats.monthly_trends.map(m => m.count))) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{month.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'incidents' && (
        <div className="px-4 py-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              📋 Pending Review ({pendingIncidents.length})
            </h3>
          </div>

          {pendingIncidents.length === 0 ? (
            <div className="card text-center py-8">
              <div className="text-4xl mb-2">✅</div>
              <p className="text-gray-600">All incidents reviewed</p>
              <p className="text-sm text-gray-500 mt-1">
                Great work! No pending incidents require your attention.
              </p>
            </div>
          ) : (
            pendingIncidents.map((incident) => (
              <div key={incident.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg ${
                    incident.severity === 'critical' ? 'bg-red-500' :
                    incident.severity === 'high' ? 'bg-orange-500' :
                    incident.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}>
                    {getIncidentTypeEmoji(incident.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium text-gray-900">{incident.title}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(incident.severity)}`}>
                        {incident.severity}
                      </span>
                    </div>
                    
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                      {incident.description}
                    </p>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500 mb-3">
                      <span>👤 {incident.reporter}</span>
                      <span>📅 {formatDate(incident.reported_at)}</span>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => verifyIncident(incident.id, true)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                      >
                        ✅ Verify
                      </button>
                      <button
                        onClick={() => setSelectedIncident(incident)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                      >
                        👁️ Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Recently Verified */}
          {verifiedIncidents.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                ✅ Recently Verified ({verifiedIncidents.slice(0, 5).length})
              </h3>
              {verifiedIncidents.slice(0, 5).map((incident) => (
                <div key={incident.id} className="card bg-green-50 border border-green-200 mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="text-xl">{getIncidentTypeEmoji(incident.type)}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{incident.title}</p>
                      <p className="text-xs text-gray-600">
                        Verified • {formatDate(incident.verified_at)}
                      </p>
                    </div>
                    <span className="text-green-600 text-xl">✓</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Incident Details Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50">
          <div className="bg-white rounded-t-2xl w-full max-w-md p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Incident Review</h3>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${
                  selectedIncident.severity === 'critical' ? 'bg-red-500' :
                  selectedIncident.severity === 'high' ? 'bg-orange-500' :
                  selectedIncident.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`}>
                  {getIncidentTypeEmoji(selectedIncident.type)}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{selectedIncident.title}</h4>
                  <p className="text-sm text-gray-500 capitalize">{selectedIncident.type.replace('_', ' ')}</p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-700">{selectedIncident.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Reporter:</span>
                  <p className="font-medium">{selectedIncident.reporter}</p>
                </div>
                <div>
                  <span className="text-gray-500">Severity:</span>
                  <p className="font-medium capitalize">{selectedIncident.severity}</p>
                </div>
                <div>
                  <span className="text-gray-500">Location:</span>
                  <p className="font-medium">{selectedIncident.location_lat?.toFixed(4)}, {selectedIncident.location_lng?.toFixed(4)}</p>
                </div>
                <div>
                  <span className="text-gray-500">Reported:</span>
                  <p className="font-medium">{formatDate(selectedIncident.reported_at)}</p>
                </div>
              </div>
              
              {selectedIncident.trees_affected && (
                <div className="text-sm">
                  <span className="text-gray-500">Trees Affected:</span>
                  <p className="font-medium">{selectedIncident.trees_affected}</p>
                </div>
              )}
              
              {selectedIncident.impact_area && (
                <div className="text-sm">
                  <span className="text-gray-500">Impact Area:</span>
                  <p className="font-medium">{selectedIncident.impact_area} hectares</p>
                </div>
              )}
              
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => verifyIncident(selectedIncident.id, true)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
                >
                  ✅ Verify Incident
                </button>
                <button
                  onClick={() => verifyIncident(selectedIncident.id, false)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
                >
                  ❌ Mark Invalid
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthorityDashboard;