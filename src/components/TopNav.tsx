import React from 'react';
import { Search, Bell, Wifi, MapPin } from 'lucide-react';
import { useAppContext } from '../store';

export function TopNav() {
  const { state } = useAppContext();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 sticky top-0 z-10">
      <div className="flex items-center gap-6">
        <h2 className="font-semibold text-slate-800">
          {state.currentRole} View
        </h2>
        {state.currentRole === 'Munshi' && (
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <MapPin className="w-3 h-3" />
              Site Geo-fenced (Radius: 1 KM)
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              <Wifi className="w-3 h-3" />
              Offline Ready. Auto-sync mode.
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search projects..." 
            className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-shadow w-64"
          />
        </div>
        <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 text-sm border border-slate-300">
          {state.currentUser?.name.charAt(0).toUpperCase() || state.currentRole.charAt(0)}
        </div>
      </div>
    </header>
  );
}
