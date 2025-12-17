import React, { useState, useEffect, useCallback } from 'react';
import { UserPlus, Clock, LogOut, MapPin, ChevronLeft } from 'lucide-react';
import { Employee, EmploymentType, LogType } from '../types';
import { getEmployees, saveEmployee, addLog, isEmployeeClockedIn, getLastLogForEmployee } from '../services/storage';
import SignaturePad from './SignaturePad';

interface EmployeePortalProps {
  onBack: () => void;
}

const EmployeePortal: React.FC<EmployeePortalProps> = ({ onBack }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'register' | 'clock'>('list');
  
  // Registration State
  const [formData, setFormData] = useState({ firstName: '', lastName: '', role: '' });
  
  // Clock View State
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [lastActionTime, setLastActionTime] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>('Ready');
  
  // Signature State
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [pendingAction, setPendingAction] = useState<LogType | null>(null);

  const loadEmployees = useCallback(() => {
    setEmployees(getEmployees());
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  useEffect(() => {
    if (selectedEmployeeId) {
      const status = isEmployeeClockedIn(selectedEmployeeId);
      setIsClockedIn(status);
      const log = getLastLogForEmployee(selectedEmployeeId);
      if (log) setLastActionTime(log.timestamp);
    }
  }, [selectedEmployeeId]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName) return;

    const newEmployee: Employee = {
      id: crypto.randomUUID(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: formData.role || 'Staff',
      type: EmploymentType.FULL_TIME,
      joinedAt: Date.now()
    };

    saveEmployee(newEmployee);
    loadEmployees();
    setFormData({ firstName: '', lastName: '', role: '' });
    setView('list');
  };

  const initiateClockAction = (type: LogType) => {
    setPendingAction(type);
    setShowSignaturePad(true);
  };

  const finalizeClockAction = (signatureData: string) => {
    if (!selectedEmployeeId || !pendingAction) return;

    setShowSignaturePad(false);
    setLocationStatus('Getting location...');
    
    const performLog = (lat?: number, long?: number) => {
      const log = {
        id: crypto.randomUUID(),
        employeeId: selectedEmployeeId,
        timestamp: Date.now(),
        type: pendingAction,
        latitude: lat,
        longitude: long,
        signature: signatureData
      };
      
      addLog(log);
      setIsClockedIn(pendingAction === LogType.CLOCK_IN);
      setLastActionTime(log.timestamp);
      setLocationStatus(lat ? 'Location verified' : 'Location skipped');
      setPendingAction(null);
      
      // Reset status message after a delay
      setTimeout(() => setLocationStatus('Ready'), 3000);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          performLog(position.coords.latitude, position.coords.longitude);
        },
        () => {
          performLog(); // Log anyway if location fails
        }
      );
    } else {
      performLog();
    }
  };

  const getElapsedTime = () => {
    if (!lastActionTime || !isClockedIn) return "00:00:00";
    const diff = Date.now() - lastActionTime;
    const seconds = Math.floor((diff / 1000) % 60);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const [timerDisplay, setTimerDisplay] = useState("00:00:00");

  useEffect(() => {
    let interval: any;
    if (isClockedIn && view === 'clock') {
      interval = setInterval(() => {
        setTimerDisplay(getElapsedTime());
      }, 1000);
    } else {
      setTimerDisplay("00:00:00");
    }
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isClockedIn, lastActionTime, view]);


  // RENDER HELPERS

  if (view === 'register') {
    return (
      <div className="flex flex-col h-full bg-slate-50 p-6">
         <button onClick={() => setView('list')} className="mb-6 flex items-center text-slate-500 hover:text-slate-800">
           <ChevronLeft className="w-5 h-5 mr-1" /> Back
        </button>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">New Employee</h2>
        <p className="text-slate-500 mb-8">Enter your details to get started.</p>
        
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
            <input 
              required
              className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Jane"
              value={formData.firstName}
              onChange={e => setFormData({...formData, firstName: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
            <input 
              required
              className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Smith"
              value={formData.lastName}
              onChange={e => setFormData({...formData, lastName: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role / Job Title</label>
            <input 
              className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Sales Associate"
              value={formData.role}
              onChange={e => setFormData({...formData, role: e.target.value})}
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold shadow-lg shadow-blue-200 mt-6 active:scale-95 transition-transform">
            Create Profile
          </button>
        </form>
      </div>
    );
  }

  if (view === 'clock' && selectedEmployeeId) {
    const employee = employees.find(e => e.id === selectedEmployeeId);
    return (
      <>
        {showSignaturePad && (
          <SignaturePad 
            actionType={pendingAction === LogType.CLOCK_IN ? "Clock In" : "Clock Out"}
            onConfirm={finalizeClockAction}
            onCancel={() => { setShowSignaturePad(false); setPendingAction(null); }}
          />
        )}
        <div className="flex flex-col h-full bg-white relative">
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
            <button onClick={() => { setView('list'); setSelectedEmployeeId(null); }} className="text-slate-500 p-2 rounded-full hover:bg-slate-100">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="font-semibold text-slate-700">{employee?.firstName} {employee?.lastName}</span>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-8">
            <div className="text-center">
              <p className="text-slate-400 font-medium tracking-wide uppercase text-sm mb-2">Current Status</p>
              <h1 className={`text-4xl font-bold ${isClockedIn ? 'text-emerald-600' : 'text-slate-700'}`}>
                {isClockedIn ? 'On the Clock' : 'Off the Clock'}
              </h1>
              {isClockedIn && (
                <p className="text-6xl font-mono text-slate-900 mt-6 font-light tracking-tighter">
                  {timerDisplay}
                </p>
              )}
            </div>

            <div className="w-full max-w-sm">
              {!isClockedIn ? (
                <button 
                  onClick={() => initiateClockAction(LogType.CLOCK_IN)}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white rounded-full py-8 shadow-xl shadow-emerald-200 active:scale-95 transition-all flex flex-col items-center justify-center gap-2 group"
                >
                  <Clock className="w-12 h-12 group-hover:scale-110 transition-transform" />
                  <span className="text-2xl font-bold">Clock In</span>
                </button>
              ) : (
                <button 
                  onClick={() => initiateClockAction(LogType.CLOCK_OUT)}
                  className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-full py-8 shadow-xl shadow-rose-200 active:scale-95 transition-all flex flex-col items-center justify-center gap-2 group"
                >
                  <LogOut className="w-12 h-12 group-hover:scale-110 transition-transform" />
                  <span className="text-2xl font-bold">Clock Out</span>
                </button>
              )}
            </div>
            
            <div className="flex items-center text-slate-400 text-sm gap-2">
               <MapPin className="w-4 h-4" />
               <span>{locationStatus}</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  // List View
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="p-6 pb-2">
         <h1 className="text-3xl font-bold text-slate-900">Who are you?</h1>
         <p className="text-slate-500 mt-2">Select your name to clock in or out.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pt-2 space-y-3">
        {employees.length === 0 && (
          <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-400 mb-4">No employees found.</p>
          </div>
        )}
        
        {employees.map(emp => (
          <button
            key={emp.id}
            onClick={() => { setSelectedEmployeeId(emp.id); setView('clock'); }}
            className="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
              {emp.firstName[0]}{emp.lastName[0]}
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-slate-800">{emp.firstName} {emp.lastName}</h3>
              <p className="text-sm text-slate-500">{emp.role}</p>
            </div>
            <div className="ml-auto">
               <div className={`w-3 h-3 rounded-full ${isEmployeeClockedIn(emp.id) ? 'bg-emerald-500' : 'bg-slate-300'}`} />
            </div>
          </button>
        ))}

        <button 
          onClick={() => setView('register')}
          className="w-full bg-transparent border-2 border-dashed border-slate-300 p-4 rounded-2xl flex items-center justify-center gap-2 text-slate-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          <span className="font-medium">I'm new here</span>
        </button>
      </div>
    </div>
  );
};

export default EmployeePortal;