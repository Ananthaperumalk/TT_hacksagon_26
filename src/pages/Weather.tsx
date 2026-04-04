import React, { useEffect, useState } from 'react';
import { CloudSun, Wind, Droplets, Sun, CloudRain } from 'lucide-react';

export default function Weather() {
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
          setData(result.weather);
        }
      } catch (error) {
        console.error('Failed to fetch weather data:', error);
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

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'Sunny': return <Sun className="h-10 w-10 text-yellow-500" />;
      case 'Partly Cloudy': return <CloudSun className="h-10 w-10 text-gray-400" />;
      case 'Rain': return <CloudRain className="h-10 w-10 text-blue-500" />;
      default: return <CloudSun className="h-10 w-10 text-gray-400" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Weather & Environment</h2>
        <p className="text-gray-500 mt-1">Current conditions and microclimate forecast.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Current Weather Hero */}
        <div className="lg:col-span-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-8 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-blue-100 font-medium mb-1">Current Weather</h3>
            <div className="flex items-center gap-6 mt-4">
              {getWeatherIcon(data.current.condition)}
              <div>
                <div className="text-5xl font-bold">{data.current.temp}°C</div>
                <div className="text-xl text-blue-100 mt-1">{data.current.condition}</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mt-10">
              <div className="flex items-center gap-3">
                <Wind className="h-6 w-6 text-blue-200" />
                <div>
                  <p className="text-blue-200 text-sm">Wind Speed</p>
                  <p className="font-semibold">{data.current.wind}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Droplets className="h-6 w-6 text-blue-200" />
                <div>
                  <p className="text-blue-200 text-sm">Precipitation</p>
                  <p className="font-semibold">{data.current.precipitation}</p>
                </div>
              </div>
            </div>
          </div>
          {/* Decorative background circle */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full blur-2xl"></div>
        </div>

        {/* Today's Forecast */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 mb-6">Today's Forecast</h3>
          <div className="space-y-6">
            {data.forecast.map((item: any, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-500 w-16">{item.time}</span>
                <div className="flex-1 flex justify-center">
                  {getWeatherIcon(item.condition)}
                </div>
                <span className="text-gray-900 font-medium w-16 text-right">{item.temp}°C</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
