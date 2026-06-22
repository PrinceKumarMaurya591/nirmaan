import React, { useState } from "react";
import { Search, Bell, Wifi, MapPin, Menu, Clock, Globe } from "lucide-react";
import { useAppContext } from "../store";
import { resizeImage } from "../lib/utils";

export function TopNav({ onMenuClick }: { onMenuClick?: () => void }) {
  const { state, markNotificationsRead, updateUser, setSearchQuery, setLanguage } = useAppContext();
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = state.notifications?.filter(n => !n.read).length || 0;

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0 sticky top-0 z-10">
      <div className="flex items-center gap-4 md:gap-6">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="font-bold text-lg md:hidden text-slate-900 mr-2 tracking-tight">
          NIRMAAN
        </h1>
        <h2 className="font-semibold text-slate-800 hidden md:block">
          {state.currentRole} View
        </h2>
        {state.currentRole === "Munshi" && (
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <MapPin className="w-3 h-3" />
              Site Geo-fenced (Radius: 1 KM)
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200 hidden sm:flex">
              <Wifi className="w-3 h-3" />
              Offline Ready
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 relative">
        <div className="flex items-center gap-2 bg-slate-100 rounded-full p-1 border border-slate-200">
          <button 
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${state.language !== 'hi' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
          >
            EN
          </button>
          <button 
            onClick={() => setLanguage('hi')}
            className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${state.language === 'hi' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
          >
            हिंदी
          </button>
        </div>
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={state.searchQuery || ''}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={state.language === 'hi' ? "प्रोजेक्ट खोजें..." : "Search projects..."}
            className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-shadow w-64"
          />
        </div>
        
        <div className="relative">
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (unreadCount > 0) markNotificationsRead();
            }}
            className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>}
          </button>

          {showNotifications && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden z-50">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 font-bold text-slate-800 flex justify-between items-center">
                Notifications
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {(!state.notifications || state.notifications.length === 0) ? (
                  <p className="p-4 text-sm text-slate-500 text-center">No new notifications</p>
                ) : (
                  state.notifications.map((notif: any) => (
                    <div key={notif.id} className={`p-4 border-b border-slate-50 text-sm ${notif.read ? 'opacity-75' : 'bg-blue-50/50'}`}>
                      <p className="text-slate-800 font-medium">{notif.message}</p>
                      <div className="flex items-center gap-1 mt-1 text-slate-400 text-xs text-right w-full justify-end">
                        <Clock className="w-3 h-3" />
                        {new Date(notif.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <label className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 text-sm border border-slate-300 cursor-pointer overflow-hidden relative group">
          {state.currentUser?.photo ? (
            <img src={state.currentUser.photo} className="w-full h-full object-cover" />
          ) : (
            state.currentUser?.name?.charAt(0).toUpperCase() || state.currentRole.charAt(0)
          )}
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-white text-[10px]">Edit</span>
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file && state.currentUser) {
              const base64 = await resizeImage(file);
              updateUser(state.currentUser!.id, { photo: base64 });
            }
          }} />
        </label>
      </div>
    </header>
  );
}
