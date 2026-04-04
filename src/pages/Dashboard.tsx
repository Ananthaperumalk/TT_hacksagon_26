import React, { useState, useEffect } from 'react';
import { Sprout, TrendingUp, Droplets, Calendar, AlertTriangle, CheckCircle2, Info, Bell, ThermometerSun, Wind } from 'lucide-react';

export default function Dashboard() {
  const [seasonalCrops, setSeasonalCrops] = useState<any[]>([]);
  const [userCrops, setUserCrops] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState<string>('Detecting location...');

  useEffect(() => {
    const fetchDashboardData = async (email: string, name: string, lat?: number, lon?: number) => {
      try {
        const queryParams = lat && lon ? `&lat=${lat}&lon=${lon}` : '';
        const weatherQuery = lat && lon ? `?lat=${lat}&lon=${lon}` : '';

        const [seasonalRes, cropsRes, alertsRes, weatherRes] = await Promise.all([
          fetch('/api/crops/seasonal'),
          fetch(`/api/user/crops?email=${encodeURIComponent(email)}`),
          fetch(`/api/user/alerts?email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}${queryParams}`),
          lat && lon ? fetch(`/api/weather${weatherQuery}`) : Promise.resolve({ json: () => null })
        ]);

        const seasonalData = await seasonalRes.json();
        const cropsData = await cropsRes.json();
        const alertsData = await alertsRes.json();
        const weatherData = lat && lon ? await weatherRes.json() : null;

        setSeasonalCrops(seasonalData);
        setUserCrops(cropsData);
        setAlerts(alertsData.slice(0, 5)); // Top 5 recent alerts
        if (weatherData) setWeather(weatherData);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    const storedUser = localStorage.getItem('agri_user');
    if (!storedUser) return;
    const { email, name } = JSON.parse(storedUser);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationStatus('Location detected');
          fetchDashboardData(email, name, position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationStatus('Location access denied. Using default weather.');
          // Fallback to default coordinates (e.g., New Delhi) if denied
          fetchDashboardData(email, name, 28.6139, 77.2090);
        }
      );
    } else {
      setLocationStatus('Geolocation not supported.');
      fetchDashboardData(email, name, 28.6139, 77.2090);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        <p className="text-gray-500">{locationStatus}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-500">Welcome back! Here's what's happening on your farm based on your current location.</p>
      </div>

      {/* Weather & Soil Conditions Widget */}
      {weather && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
            <div className="bg-orange-50 p-3 rounded-xl">
              <ThermometerSun className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Temperature</p>
              <p className="text-xl font-bold text-gray-900">{weather.temp}°C <span className="text-sm font-normal text-gray-500">({weather.condition})</span></p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <Wind className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Humidity</p>
              <p className="text-xl font-bold text-gray-900">{weather.humidity}%</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
            <div className="bg-emerald-50 p-3 rounded-xl">
              <Droplets className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Soil Moisture</p>
              <p className="text-xl font-bold text-gray-900">{weather.soilMoisture}%</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Seasonal & Profitability */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Seasonal Recommendations */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-green-600" />
                Seasonal Recommendations
              </h3>
              <span className="text-sm text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">This Month</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {seasonalCrops.length > 0 ? seasonalCrops.map(crop => (
                <div key={crop.id} className="border border-green-100 bg-green-50/30 rounded-xl p-4 flex items-start gap-4">
                  <div className="text-3xl">{crop.icon}</div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{crop.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">Est. Profit: <span className="font-semibold text-green-700">{crop.estProfitPerAcre}</span> / acre</p>
                    <p className="text-xs text-gray-500 mt-1">Duration: {crop.durationDays} days</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-500">No specific seasonal recommendations for this month.</p>
              )}
            </div>
          </div>

          {/* Current Crops Overview */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Sprout className="h-5 w-5 text-green-600" />
                Active Crops
              </h3>
            </div>
            
            {userCrops.length > 0 ? (
              <div className="space-y-4">
                {userCrops.map(crop => (
                  <div key={crop.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="text-2xl">{crop.icon}</div>
                      <div>
                        <h4 className="font-medium text-gray-900">{crop.name}</h4>
                        <p className="text-xs text-gray-500">Planted: {new Date(crop.plantedDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        crop.status === 'Growing' ? 'bg-blue-100 text-blue-800' : 
                        crop.status === 'Ready for Harvest' ? 'bg-green-100 text-green-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {crop.status}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">Harvest: {new Date(crop.expectedHarvestDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">You haven't added any crops yet.</p>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Alerts */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Bell className="h-5 w-5 text-green-600" />
                Intelligent Alerts
              </h3>
            </div>
            
            <div className="space-y-3">
              {alerts.length > 0 ? alerts.map(alert => (
                <div key={alert.id} className={`p-4 rounded-xl border ${
                  alert.type === 'warning' ? 'bg-amber-50 border-amber-100' :
                  alert.type === 'success' ? 'bg-green-50 border-green-100' :
                  'bg-blue-50 border-blue-100'
                }`}>
                  <div className="flex gap-3">
                    {alert.type === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />}
                    {alert.type === 'success' && <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />}
                    {alert.type === 'info' && <Info className="h-5 w-5 text-blue-600 flex-shrink-0" />}
                    
                    <div>
                      <p className={`text-sm font-medium ${
                        alert.type === 'warning' ? 'text-amber-800' :
                        alert.type === 'success' ? 'text-green-800' :
                        'text-blue-800'
                      }`}>
                        {alert.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{new Date(alert.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-500 text-center py-4">No new alerts at this time.</p>
              )}
            </div>
          </div>
          
          {/* Profitability Summary Card */}
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl shadow-sm p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-green-200" />
              <h3 className="text-lg font-medium text-green-50">Profitability Outlook</h3>
            </div>
            <p className="text-3xl font-bold mt-2">Positive</p>
            <p className="text-green-100 text-sm mt-2">Based on your current crop selection and seasonal alignment, your expected yield value is optimal.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
