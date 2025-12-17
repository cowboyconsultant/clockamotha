import React, { useState, useEffect } from 'react';
import { Users, Clock, FileText, Sparkles, RefreshCw, AlertTriangle, PenTool, X } from 'lucide-react';
import { getEmployees, getLogs, isEmployeeClockedIn } from '../services/storage';
import { Employee, TimeLog } from '../types';
import { generateHRReport } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface AdminDashboardProps {
  onBack: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'status' | 'history' | 'insights'>('status');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [logs, setLogs] = useState<TimeLog[]>([]);
  
  // Signature Modal State
  const [selectedSignature, setSelectedSignature] = useState<string | null>(null);
  
  // Insight State
  const [report, setReport] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  const refreshData = () => {
    setEmployees(getEmployees());
    setLogs(getLogs());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    const result = await generateHRReport(employees, logs);
    setReport(result);
    setIsGenerating(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Signature Viewer Modal */}
      {selectedSignature && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-2xl overflow-hidden shadow-2xl w-full max-w-sm">
             <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Verified Signature</h3>
                <button onClick={() => setSelectedSignature(null)} className="p-1 hover:bg-slate-100 rounded-full">
                  <X className="w-6 h-6 text-slate-500" />
                </button>
             </div>
             <div className="p-6 bg-slate-50 flex justify-center">
               <img src={selectedSignature} alt="Employee Signature" className="max-w-full h-auto border border-slate-200 rounded-xl bg-white" />
             </div>
             <div className="p-4 text-center text-xs text-slate-400 bg-white">
               Digital Signature captured at time of event.
             </div>
           </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-xs text-slate-500">Overview & Controls</p>
        </div>
        <button onClick={refreshData} className="p-2 text-slate-400 hover:text-blue-600 rounded-full hover:bg-blue-50">
           <RefreshCw className="w-5 h-5" />
        </button>
      </div>
      
      {/* Local Storage Warning Banner */}
      <div className="bg-amber-50 px-4 py-2 border-b border-amber-100 flex items-center gap-2 text-xs text-amber-700">
         <AlertTriangle className="w-4 h-4 shrink-0" />
         <span>Mode: Kiosk (Employees clock in on this device)</span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'status' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Active</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-1">
                    {employees.filter(e => isEmployeeClockedIn(e.id)).length}
                  </p>
               </div>
               <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Total Staff</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{employees.length}</p>
               </div>
            </div>

            <h3 className="font-semibold text-slate-700 mt-4 px-1">Real-time Status</h3>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 divide-y divide-slate-100">
              {employees.length === 0 ? (
                <div className="p-6 text-center text-slate-400">No employees recorded.</div>
              ) : employees.map(emp => {
                const isOnline = isEmployeeClockedIn(emp.id);
                return (
                  <div key={emp.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <div>
                        <p className="font-medium text-slate-800">{emp.firstName} {emp.lastName}</p>
                        <p className="text-xs text-slate-400">{emp.role}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {isOnline ? 'Working' : 'Away'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-700 px-1">Recent Logs</h3>
            {logs.length === 0 && <p className="text-center text-slate-400 py-8">No activity logs yet.</p>}
            {[...logs].reverse().map(log => {
               const emp = employees.find(e => e.id === log.employeeId);
               return (
                 <div key={log.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-slate-800">{emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleDateString()} at {new Date(log.timestamp).toLocaleTimeString()}</p>
                        {log.signature && (
                          <button 
                            onClick={() => setSelectedSignature(log.signature!)}
                            className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 hover:bg-blue-100"
                          >
                            <PenTool className="w-3 h-3" /> Signed
                          </button>
                        )}
                      </div>
                    </div>
                    <div className={`text-sm font-bold ${log.type === 'CLOCK_IN' ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {log.type === 'CLOCK_IN' ? 'IN' : 'OUT'}
                    </div>
                 </div>
               )
            })}
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg">
               <div className="flex items-start justify-between">
                 <div>
                   <h2 className="text-xl font-bold flex items-center gap-2">
                     <Sparkles className="w-5 h-5 text-yellow-300" /> AI Insights
                   </h2>
                   <p className="text-indigo-100 text-sm mt-1">Generate a summary of team performance using Gemini.</p>
                 </div>
               </div>
               <button 
                 onClick={handleGenerateReport}
                 disabled={isGenerating}
                 className="mt-6 w-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-xl py-3 text-sm font-semibold transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
               >
                 {isGenerating ? (
                   <>Processing...</> 
                 ) : (
                   <>Generate Report</>
                 )}
               </button>
            </div>

            {report && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 prose prose-slate prose-sm max-w-none">
                <ReactMarkdown>{report}</ReactMarkdown>
              </div>
            )}
            
            {!report && !isGenerating && (
              <div className="text-center p-8 text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                <p>Tap "Generate" to analyze timesheets.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div className="bg-white border-t border-slate-200 flex justify-around p-2 pb-safe">
        <button 
          onClick={() => setActiveTab('status')}
          className={`p-3 rounded-xl flex flex-col items-center gap-1 w-full transition-colors ${activeTab === 'status' ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-medium">Team</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`p-3 rounded-xl flex flex-col items-center gap-1 w-full transition-colors ${activeTab === 'history' ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[10px] font-medium">History</span>
        </button>
        <button 
          onClick={() => setActiveTab('insights')}
          className={`p-3 rounded-xl flex flex-col items-center gap-1 w-full transition-colors ${activeTab === 'insights' ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] font-medium">AI Insights</span>
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;