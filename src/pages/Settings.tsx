import React, { useState, useEffect } from 'react';
import { Shield, Smartphone, Leaf, Save, Calendar, Droplets, Sprout, Mail, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const navigate = useNavigate();
  const [notificationEmail, setNotificationEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const savedEmail = localStorage.getItem('agri_notification_email');
    if (savedEmail) {
      setNotificationEmail(savedEmail);
    } else {
      const storedUser = localStorage.getItem('agri_user');
      if (storedUser) {
        setNotificationEmail(JSON.parse(storedUser).email);
      }
    }
  }, []);

  const handleSaveSettings = () => {
    setIsSaving(true);
    localStorage.setItem('agri_notification_email', notificationEmail);
    setTimeout(() => {
      setIsSaving(false);
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    }, 600);
  };

  const handleResetApp = async () => {
    if (!window.confirm("Are you sure you want to completely reset the app? This will delete all your crops and alerts.")) {
      return;
    }
    
    setIsResetting(true);
    const storedUser = localStorage.getItem('agri_user');
    if (storedUser) {
      const { email } = JSON.parse(storedUser);
      try {
        await fetch(`/api/user/data?email=${encodeURIComponent(email)}`, { method: 'DELETE' });
      } catch (e) {
        console.error("Failed to clear backend data", e);
      }
    }
    
    localStorage.removeItem('agri_user');
    localStorage.removeItem('agri_notification_email');
    navigate('/login');
  };

  return (
    <div className="max-w-4xl mx-auto relative">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-500 mt-1">Manage your farm profile, privacy, and system preferences.</p>
      </div>

      <div className="space-y-6">
        {/* Notification Preferences */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3 bg-gray-50">
            <Mail className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-medium text-gray-900">Notification Preferences</h3>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alert Notification Email</label>
              <p className="text-xs text-gray-500 mb-3">This is the dedicated email address where the system will send automated crop and weather alerts.</p>
              <input 
                type="email" 
                value={notificationEmail}
                onChange={(e) => setNotificationEmail(e.target.value)}
                className="w-full max-w-md border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 p-2.5 border"
                placeholder="alerts@myfarm.com"
              />
            </div>
          </div>
        </div>

        {/* Crop Profile */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3 bg-gray-50">
            <Leaf className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-medium text-gray-900">Crop Profile & Customization</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Crop Type</label>
                <select className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 p-2.5 border">
                  <option>Wheat</option>
                  <option>Corn</option>
                  <option>Soybeans</option>
                  <option>Rice</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Growth Stage</label>
                <select className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 p-2.5 border">
                  <option>Seedling</option>
                  <option>Vegetative</option>
                  <option>Flowering</option>
                  <option>Maturity</option>
                </select>
              </div>
            </div>
            <p className="text-sm text-gray-500">Alert thresholds will be automatically adjusted based on the selected crop type and growth stage.</p>
          </div>
        </div>

        {/* Data Privacy */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3 bg-gray-50">
            <Shield className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-medium text-gray-900">Data Privacy & Security</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-gray-900">Cloud Data Sync</h4>
                <p className="text-sm text-gray-500">Sync sensor data to cloud for remote access.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div>
                <h4 className="text-sm font-medium text-gray-900">Anonymous Analytics</h4>
                <p className="text-sm text-gray-500">Share anonymous yield data to improve AI models.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Device Management */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3 bg-gray-50">
            <Smartphone className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-medium text-gray-900">Device Management</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Main Gateway (Node 1)</h4>
                  <p className="text-xs text-green-600 mt-1">Online • Last seen: Just now</p>
                </div>
                <button className="text-sm text-gray-600 hover:text-gray-900 font-medium">Configure</button>
              </div>
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Soil Sensor Array (Node 2)</h4>
                  <p className="text-xs text-green-600 mt-1">Online • Last seen: 2 mins ago</p>
                </div>
                <button className="text-sm text-gray-600 hover:text-gray-900 font-medium">Configure</button>
              </div>
            </div>
            <button className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-600 hover:border-gray-400 hover:text-gray-800 transition-colors">
              + Add New Device
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 rounded-2xl border border-red-200 shadow-sm overflow-hidden mt-8">
          <div className="p-6 border-b border-red-200 flex items-center gap-3 bg-red-100/50">
            <Trash2 className="h-5 w-5 text-red-600" />
            <h3 className="text-lg font-medium text-red-900">Danger Zone</h3>
          </div>
          <div className="p-6">
            <p className="text-sm text-red-700 mb-4">Resetting the app will permanently delete all your planted crops, alert history, and settings. You will be logged out.</p>
            <button 
              onClick={handleResetApp}
              disabled={isResetting}
              className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {isResetting ? 'Resetting...' : 'Factory Reset App'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4 pt-4">
          {saveMessage && <span className="text-sm font-medium text-green-600">{saveMessage}</span>}
          <button 
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors shadow-sm disabled:opacity-70"
          >
            {isSaving ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
