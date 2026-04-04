import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Activity, Shield, Smartphone, ArrowRight, CloudSun, Droplets } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-green-100 selection:text-green-900">
      {/* Navbar */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-md fixed w-full z-50 top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="bg-green-600 p-2 rounded-xl">
                <Sprout className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900 tracking-tight">AgriSmart</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium px-4 py-2 transition-colors">
                Log in
              </Link>
              <Link to="/login" className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-full font-medium transition-all shadow-sm hover:shadow-md flex items-center gap-2">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-green-50/50 to-white"></div>
          <div className="absolute right-0 top-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-green-100/40 rounded-full blur-3xl"></div>
          <div className="absolute left-0 bottom-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-blue-50/40 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-100 text-green-700 font-medium text-sm mb-8">
            <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
            Live IoT Monitoring System
          </div>
          <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 tracking-tight mb-8 leading-tight">
            Smart Agriculture <br className="hidden lg:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">
              Monitoring Dashboard
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Real-time insights for your farm. Monitor soil moisture, temperature, and crop health instantly from your smartphone or PC.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link to="/login" className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 flex items-center justify-center gap-2">
              Access Dashboard
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Features & Novelty</h2>
            <p className="mt-4 text-lg text-gray-600">Everything you need to manage your farm efficiently.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:border-green-100 hover:bg-green-50/50 transition-colors">
              <div className="bg-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm mb-6">
                <Activity className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Real-Time Monitoring</h3>
              <p className="text-gray-600 leading-relaxed">
                Provides instant data on crop and environmental conditions for timely action. Live updates every 3 seconds.
              </p>
            </div>

            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:border-blue-100 hover:bg-blue-50/50 transition-colors">
              <div className="bg-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm mb-6">
                <Smartphone className="h-7 w-7 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Automated Alerts</h3>
              <p className="text-gray-600 leading-relaxed">
                Notifies farmers during critical conditions, reducing manual monitoring. Accessible directly on your mobile phone.
              </p>
            </div>

            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:border-purple-100 hover:bg-purple-50/50 transition-colors">
              <div className="bg-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm mb-6">
                <Shield className="h-7 w-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Customizable Solutions</h3>
              <p className="text-gray-600 leading-relaxed">
                Adaptable to different crops and farming practices. Secure data privacy and user-centric control.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
