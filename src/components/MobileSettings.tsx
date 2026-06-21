import React from 'react';
import { useAppContext } from '../store';
import { Role } from '../types';
import { ShieldAlert, LogOut, User, KeyRound, CheckCircle2 } from 'lucide-react';

export function MobileSettings() {
  const { state, logout, resetPin } = useAppContext();
  
  const [isChangingPin, setIsChangingPin] = React.useState(false);
  const [oldPin, setOldPin] = React.useState('');
  const [newPin, setNewPin] = React.useState('');
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState(false);

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.currentUser) return;
    
    if (oldPin !== state.currentUser.pin) {
      setError('Incorrect old PIN');
      return;
    }
    if (newPin.length < 4) {
      setError('New PIN must be at least 4 digits');
      return;
    }
    
    resetPin(state.currentUser.phone, newPin);
    setSuccess(true);
    setTimeout(() => {
      setIsChangingPin(false);
      setSuccess(false);
      setOldPin('');
      setNewPin('');
    }, 2000);
  };

  if (isChangingPin) {
    return (
      <div className="px-5 space-y-6 animate-in slide-in-from-right-4 duration-300 py-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Change Secure PIN</h2>
        
        {success ? (
          <div className="bg-green-50 p-6 rounded-2xl flex flex-col items-center text-center border border-green-200">
            <CheckCircle2 className="w-12 h-12 text-green-500 mb-3" />
            <h3 className="text-lg font-bold text-green-800">PIN Updated</h3>
            <p className="text-sm text-green-600">Your new PIN has been saved successfully.</p>
          </div>
        ) : (
          <form onSubmit={handleChangePin} className="space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Current PIN</label>
              <input 
                type="password" 
                required
                value={oldPin}
                onChange={e => {setOldPin(e.target.value); setError('');}}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 outline-none focus:border-amber-500 tracking-widest text-lg text-center" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">New PIN</label>
              <input 
                type="password" 
                required
                value={newPin}
                onChange={e => {setNewPin(e.target.value); setError('');}}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 outline-none focus:border-amber-500 tracking-widest text-lg text-center" 
              />
            </div>
            
            {error && <p className="text-sm text-red-600 text-center font-medium">{error}</p>}
            
            <div className="flex gap-3 pt-4">
              <button 
                type="button"
                onClick={() => setIsChangingPin(false)}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 px-4 py-3 bg-amber-500 text-slate-900 font-bold rounded-xl shadow-md hover:bg-amber-600"
              >
                Update PIN
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="px-5 space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col items-center justify-center py-6">
        <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4 border-4 border-white shadow-md">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">{state.currentUser?.name}</h2>
        <p className="text-sm font-semibold text-slate-500 mt-1 uppercase tracking-widest">{state.currentUser?.role}</p>
        <p className="text-xs text-slate-400 mt-1">{state.currentUser?.phone}</p>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Account Security</h3>
        </div>
        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
          Your account is secured with a 4-digit PIN. Do not share your PIN with anyone. If you forget your PIN, contact the Office Staff or Admin.
        </p>
      </div>

      <div className="space-y-3">
        <button onClick={() => setIsChangingPin(true)} className="w-full flex items-center gap-3 bg-white p-4 justify-between border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors">
          <div className="flex items-center gap-3">
            <KeyRound className="w-5 h-5 text-slate-500" />
            <span className="font-semibold text-slate-700">Change PIN</span>
          </div>
        </button>
        
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 bg-red-50 p-4 border border-red-100 rounded-xl justify-center shadow-sm active:scale-95 transition-transform"
        >
          <LogOut className="w-5 h-5 text-red-600" />
          <span className="font-bold text-red-600">Logout Safely</span>
        </button>
      </div>
    </div>
  );
}
