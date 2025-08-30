import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ReportIncident = ({ user }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    type: '',
    severity: '',
    title: '',
    description: '',
    location_lat: null,
    location_lng: null,
    location_name: '',
    tags: [],
    impact_area: null,
    trees_affected: null
  });

  useEffect(() => {
    if (currentStep === 2) {
      getLocation();
    }
  }, [currentStep]);

  const getLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setLocation(coords);
          setFormData(prev => ({
            ...prev,
            location_lat: coords.lat,
            location_lng: coords.lng
          }));
          setLoading(false);
          
          // Reverse geocoding to get location name
          reverseGeocode(coords.lat, coords.lng);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLoading(false);
          alert('Unable to get your location. Please enable GPS and try again.');
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      // Using a simple reverse geocoding approach
      setFormData(prev => ({
        ...prev,
        location_name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      }));
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
    }
  };

  const handleImageCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Create incident
      const incidentResponse = await axios.post(`${API}/incidents`, formData);
      
      // Upload image if available
      if (image) {
        const imageData = new FormData();
        imageData.append('image_data', image);
        
        await axios.post(`${API}/incidents/${incidentResponse.data.incident_id}/upload-image`, imageData);
      }

      // Success notification
      alert('Incident reported successfully! Thank you for protecting our mangroves.');
      navigate('/');
    } catch (error) {
      console.error('Failed to report incident:', error);
      alert('Failed to report incident. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const incidentTypes = [
    { value: 'illegal_cutting', label: 'Illegal Cutting', icon: '🪓', desc: 'Unauthorized mangrove cutting' },
    { value: 'pollution', label: 'Pollution', icon: '🏭', desc: 'Water or air contamination' },
    { value: 'land_reclamation', label: 'Land Reclamation', icon: '🏗️', desc: 'Illegal land development' },
    { value: 'dumping', label: 'Illegal Dumping', icon: '🗑️', desc: 'Waste disposal in mangroves' },
    { value: 'other', label: 'Other', icon: '⚠️', desc: 'Other environmental threats' }
  ];

  const severityLevels = [
    { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800', desc: 'Minor threat, isolated incident' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800', desc: 'Moderate threat, ongoing concern' },
    { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800', desc: 'Serious threat, immediate attention needed' },
    { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-800', desc: 'Severe threat, urgent action required' }
  ];

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6 fade-in">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">What type of incident are you reporting?</h3>
            <div className="space-y-3">
              {incidentTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setFormData({...formData, type: type.value})}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    formData.type === type.value
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{type.icon}</div>
                    <div>
                      <div className="font-medium text-gray-900">{type.label}</div>
                      <div className="text-sm text-gray-500">{type.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6 fade-in">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">📍 Getting Your Location</h3>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Getting your location...</p>
              </div>
            ) : location ? (
              <div className="card bg-emerald-50 border border-emerald-200">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">📍</div>
                  <div>
                    <div className="font-medium text-emerald-900">Location Captured</div>
                    <div className="text-sm text-emerald-700">
                      {formData.location_name || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <button
                  onClick={getLocation}
                  className="btn-primary"
                >
                  📍 Get My Location
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  We need your location to accurately report the incident
                </p>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 fade-in">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">📸 Capture Evidence</h3>
            
            <div className="camera-button w-full text-center">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageCapture}
              />
              {imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="image-preview mx-auto"
                  />
                  <p className="text-sm">Tap to change photo</p>
                </div>
              ) : (
                <div className="py-8">
                  <div className="text-4xl mb-2">📷</div>
                  <p className="text-lg font-semibold">Take a Photo</p>
                  <p className="text-sm opacity-90 mt-1">
                    Visual evidence helps verify your report
                  </p>
                </div>
              )}
            </div>

            <div className="text-center">
              <button
                onClick={() => setCurrentStep(4)}
                className="btn-secondary"
              >
                Skip Photo (Optional)
              </button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6 fade-in">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">📝 Incident Details</h3>
            
            <div className="form-group">
              <label className="form-label">Severity Level</label>
              <div className="space-y-2">
                {severityLevels.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setFormData({...formData, severity: level.value})}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                      formData.severity === level.value
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${level.color}`}>
                          {level.label}
                        </span>
                        <p className="text-sm text-gray-600 mt-1">{level.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Brief Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Illegal cutting near fishing area"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                rows="4"
                placeholder="Describe what you observed in detail..."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Trees Affected (Optional)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Number of trees"
                  value={formData.trees_affected || ''}
                  onChange={(e) => setFormData({...formData, trees_affected: e.target.value ? parseInt(e.target.value) : null})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Area (hectares, Optional)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  placeholder="e.g., 0.5"
                  value={formData.impact_area || ''}
                  onChange={(e) => setFormData({...formData, impact_area: e.target.value ? parseFloat(e.target.value) : null})}
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return formData.type;
      case 2: return location;
      case 3: return true; // Photo is optional
      case 4: return formData.severity && formData.title && formData.description;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => currentStep > 1 ? setCurrentStep(currentStep - 1) : navigate('/')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ←
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Report Incident</h1>
            <div className="flex items-center space-x-2 mt-1">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={`h-2 flex-1 rounded-full ${
                    step <= currentStep ? 'bg-emerald-500' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-1">Step {currentStep} of 4</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6">
        {renderStep()}

        {/* Navigation */}
        <div className="fixed bottom-20 left-4 right-4 bg-white p-4 rounded-xl border border-gray-200 shadow-lg">
          <div className="flex space-x-3">
            {currentStep > 1 && (
              <button
                onClick={() => setCurrentStep(currentStep - 1)}
                className="btn-secondary flex-1"
              >
                Previous
              </button>
            )}
            
            {currentStep < 4 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={!canProceed()}
                className={`btn-primary flex-1 ${!canProceed() ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!canProceed() || loading}
                className={`btn-primary flex-1 flex items-center justify-center ${
                  !canProceed() || loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {loading ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  'Submit Report'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportIncident;