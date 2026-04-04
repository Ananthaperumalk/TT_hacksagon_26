import React, { useEffect, useState } from 'react';
import { 
  ThermometerSun, 
  Droplets, 
  Activity, 
  Sun,
  AlertTriangle,
  Bell
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function Overview() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/dashboard-data');
        if (!response.ok) return;
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const result = await response.json();
          setData(result);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-500 mt-1">Real-time monitoring of your farm's critical metrics.</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white overflow-hidden shadow-sm rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-orange-50 rounded-xl p-3">
              <ThermometerSun className="h-6 w-6 text-orange-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Temperature</dt>
                <dd className="text-2xl font-semibold text-gray-900">{data.overview.temperature}°C</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-sm rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-50 rounded-xl p-3">
              <Droplets className="h-6 w-6 text-blue-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Air Humidity</dt>
                <dd className="text-2xl font-semibold text-gray-900">{data.overview.humidity}%</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-sm rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-amber-50 rounded-xl p-3">
              <Activity className="h-6 w-6 text-amber-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Soil Moisture</dt>
                <dd className="text-2xl font-semibold text-gray-900">{data.overview.soilMoisture}%</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts Area */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Temperature Trend</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.historicalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="temp" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sidebar / Quick Alerts */}
        <div className="flex flex-col gap-8">
          <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-6 flex-1">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Recent Alerts</h3>
            </div>
            <div className="space-y-4">
              {data.alerts.slice(0, 3).map((alert: any) => (
                <div key={alert.id} className={`p-4 rounded-xl flex gap-3 ${alert.type === 'critical' || alert.type === 'warning' ? 'bg-red-50' : 'bg-blue-50'}`}>
                  {alert.type === 'critical' || alert.type === 'warning' ? (
                    <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  ) : (
                    <Bell className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className={`text-sm font-medium ${alert.type === 'critical' || alert.type === 'warning' ? 'text-red-800' : 'text-blue-800'}`}>
                      {alert.title}
                    </p>
                    <p className={`text-xs mt-1 ${alert.type === 'critical' || alert.type === 'warning' ? 'text-red-600' : 'text-blue-600'}`}>
                      {alert.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
