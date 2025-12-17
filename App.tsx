import React, { useState, useEffect } from 'react';
import { Briefcase, Shield } from 'lucide-react';
import EmployeePortal from './components/EmployeePortal';
import AdminDashboard from './components/AdminDashboard';
import { seedDemoData } from './services/storage';

const App: React.FC = () => {
  const [appMode, setAppMode] = useState<'home' | 'employee' | 'admin'>('home');

  useEffect(() => {
    seedDemoData();
  }, []);

  if (appMode === 'employee') {
    return <EmployeePortal onBack={() => setAppMode('home')} />;
  }

  if (appMode === 'admin') {
    return <AdminDashboard onBack={() => setAppMode('home')} />;
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div className="bg-slate-100 p-8 text-center border-b border-slate-200">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-blue-200 mb-4">
            <ClockIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">SwiftClock AI</h1>
          <p className="text-slate-500 text-sm mt-1">Smart Time Tracking for Modern Teams</p>
        </div>

        <div className="p-8 space-y-4">
          <button 
            onClick={() => setAppMode('employee')}
            className="w-full group bg-white border border-slate-200 hover:border-blue-500 p-6 rounded-2xl flex items-center gap-4 transition-all shadow-sm hover:shadow-md"
          >
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Briefcase className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-bold text-slate-800">Employee Portal</h3>
              <p className="text-sm text-slate-500">Clock in, clock out, and register</p>
            </div>
          </button>

          <button 
            onClick={() => setAppMode('admin')}
            className="w-full group bg-white border border-slate-200 hover:border-indigo-500 p-6 rounded-2xl flex items-center gap-4 transition-all shadow-sm hover:shadow-md"
          >
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Shield className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-bold text-slate-800">Admin Dashboard</h3>
              <p className="text-sm text-slate-500">View logs and AI reports</p>
            </div>
          </button>
        </div>

        <div className="p-6 bg-slate-50 text-center text-xs text-slate-400">
          <p>Powered by Gemini 2.5 Flash</p>
        </div>
      </div>
    </div>
  );
};

// Simple SVG icon for the logo
const ClockIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export default App;