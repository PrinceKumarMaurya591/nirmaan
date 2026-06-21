import React from 'react';
import { Home, PlusCircle, History, Settings, Wifi, Battery, MapPin } from 'lucide-react';
import { useAppContext } from '../store';

export function MobileLayout({ children }: { children: React.ReactNode }) {
  const { state, setView } = useAppContext();

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 md:p-8 overflow-hidden font-sans">
      <div className="w-full max-w-[400px] h-[100dvh] md:h-[850px] md:rounded-[2.5rem] bg-slate-50 relative shadow-2xl overflow-hidden flex flex-col md:border-[8px] border-slate-800">

        {/* iOS Status Bar Mock */}
        <div className="h-7 w-full bg-slate-900 text-white flex items-center justify-between px-5 text-[11px] font-medium shrink-0 pt-1">
           <span>9:41</span>
           <div className="flex items-center gap-1.5">
             <Wifi className="w-3 h-3" />
             <Battery className="w-4 h-4" />
           </div>
        </div>

        {/* App Header */}
        <div className="bg-amber-500 text-slate-900 p-4 pb-5 rounded-b-3xl shrink-0 shadow-sm relative z-10 transition-all">
          <div className="flex justify-between items-start mb-1">
            <div>
              <h1 className="font-bold text-xl tracking-tight leading-none">NIRMAAN</h1>
              <p className="text-xs font-semibold text-amber-900/80 mt-1 uppercase tracking-wider">{state.currentUser?.name || state.currentRole}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold shadow-sm text-sm border-2 border-amber-400">
              {state.currentUser?.name.charAt(0).toUpperCase() || state.currentRole.charAt(0)}
            </div>
          </div>
          {/* Geofence indicator */}
          {state.currentRole !== 'Site Incharge' && (
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white text-emerald-700 text-[10px] font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1 border border-emerald-100 whitespace-nowrap">
              <MapPin className="w-3 h-3" />
              Site Lock Active (1 KM radius)
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar pb-24 pt-4 relative bg-slate-50">
          {children}
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-0 left-0 w-full bg-white border-t border-slate-200 px-6 py-2 flex justify-between items-center pb-safe box-border shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20 h-[72px]">
          <button
            onClick={() => setView('mobile_home')}
            className={`flex flex-col items-center gap-1 transition-colors ${state.currentView === 'mobile_home' ? 'text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
          </button>
          
          <button
            onClick={() => setView('munshi_entry')}
            className="flex flex-col items-center justify-center -mt-8 relative group"
          >
            <div className={`p-4 rounded-full shadow-lg transition-transform active:scale-95 flex items-center justify-center ${state.currentView === 'munshi_entry' ? 'bg-amber-600 border-4 border-amber-100/50' : 'bg-amber-500 text-slate-900 border-4 border-slate-50'}`}>
              <PlusCircle className="w-7 h-7 text-white" />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider mt-1 absolute -bottom-4 ${state.currentView === 'munshi_entry' ? 'text-amber-600' : 'text-slate-400'}`}>Entry</span>
          </button>
          
          <button
            onClick={() => setView('mobile_settings')}
            className={`flex flex-col items-center gap-1 transition-colors ${state.currentView === 'mobile_settings' ? 'text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
}
