import React, { useState } from 'react';
import { useAppContext } from '../store';
import { HardHat, LogIn, Key, ArrowLeft, CheckCircle2 } from 'lucide-react';

export function Login() {
  const { login, resetPin } = useAppContext();
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  // Recovery State
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState(1); // 1: Phone, 2: OTP, 3: New PIN
  const [recoveryPhone, setRecoveryPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPin, setNewPin] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [recoverySuccess, setRecoverySuccess] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setErrorMsg('');
    const result = login(phone, pin);
    if (result === true) {
      // success
    } else if (typeof result === 'object' && result?.error) {
      setErrorMsg(result.error);
    } else {
      setError(true);
    }
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    
    if (recoveryStep === 1) {
      if (recoveryPhone.length < 10) {
        setRecoveryError('Please enter a valid 10-digit mobile number.');
        return;
      }
      setRecoveryStep(2);
    } else if (recoveryStep === 2) {
      if (otp !== '123456') { // Mock OTP validation
        setRecoveryError('Invalid OTP. Please enter 123456.');
        return;
      }
      setRecoveryStep(3);
    } else if (recoveryStep === 3) {
      if (newPin.length < 4) {
        setRecoveryError('PIN must be at least 4 digits.');
        return;
      }
      const success = resetPin(recoveryPhone, newPin);
      if (success) {
        setRecoverySuccess(true);
        setTimeout(() => {
          setIsRecovering(false);
          setRecoveryStep(1);
          setRecoveryPhone('');
          setOtp('');
          setNewPin('');
          setRecoverySuccess(false);
          setPhone(recoveryPhone);
        }, 2000);
      } else {
        setRecoveryError('Account not found with this number.');
      }
    }
  };

  if (isRecovering) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-slate-900 p-6 text-white flex items-center gap-4">
            <button 
              onClick={() => setIsRecovering(false)} 
              className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Account Recovery</h2>
              <p className="text-slate-400 text-xs mt-1">Reset your secure PIN</p>
            </div>
          </div>
          
          <div className="p-8">
            {recoverySuccess ? (
              <div className="text-center py-8 animate-in fade-in">
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-800">PIN Reset Successful</h3>
                <p className="text-slate-500 mt-2">You can now login with your new PIN.</p>
              </div>
            ) : (
              <form onSubmit={handleRecoverySubmit} className="space-y-6">
                
                {/* Step Progress */}
                <div className="flex gap-2 mb-6">
                  <div className={`h-1.5 flex-1 rounded-full ${recoveryStep >= 1 ? 'bg-amber-500' : 'bg-slate-200'}`}></div>
                  <div className={`h-1.5 flex-1 rounded-full ${recoveryStep >= 2 ? 'bg-amber-500' : 'bg-slate-200'}`}></div>
                  <div className={`h-1.5 flex-1 rounded-full ${recoveryStep >= 3 ? 'bg-amber-500' : 'bg-slate-200'}`}></div>
                </div>

                {recoveryStep === 1 && (
                  <div className="space-y-4 animate-in slide-in-from-right-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Registered Mobile</label>
                      <input 
                        type="tel" 
                        required
                        value={recoveryPhone}
                        onChange={e => setRecoveryPhone(e.target.value)}
                        placeholder="Enter your mobile number" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500" 
                      />
                    </div>
                  </div>
                )}

                {recoveryStep === 2 && (
                  <div className="space-y-4 animate-in slide-in-from-right-4">
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700 font-medium flex items-start gap-2 mb-4">
                      <span>An OTP has been sent to {recoveryPhone}. <br/><strong>(Hint: Use 123456)</strong></span>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Enter OTP</label>
                      <input 
                        type="text" 
                        required
                        value={otp}
                        onChange={e => setOtp(e.target.value)}
                        placeholder="6-digit OTP" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 tracking-widest text-center text-lg" 
                      />
                    </div>
                  </div>
                )}

                {recoveryStep === 3 && (
                  <div className="space-y-4 animate-in slide-in-from-right-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Set New PIN</label>
                      <input 
                        type="password" 
                        required
                        value={newPin}
                        onChange={e => setNewPin(e.target.value)}
                        placeholder="Enter new 4-digit PIN" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 tracking-widest text-center text-lg" 
                      />
                    </div>
                  </div>
                )}

                {recoveryError && (
                  <p className="text-sm text-red-600 font-medium text-center bg-red-50 p-2 rounded-lg">
                    {recoveryError}
                  </p>
                )}

                <button 
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold py-3.5 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  {recoveryStep === 3 ? 'Confirm Reset' : 'Continue'} <LogIn className="w-5 h-5 flex-shrink-0" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in duration-500">
        <div className="bg-slate-900 p-8 text-center text-white">
          <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg border-2 border-slate-800">
            <HardHat className="w-8 h-8 text-slate-900" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">NIRMAAN</h1>
          <p className="text-slate-400 text-sm mt-2">Project Management System</p>
        </div>
        
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Mobile Number</label>
              <input 
                type="tel" 
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Enter registered mobile number" 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-shadow" 
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Secure PIN</label>
                <button 
                  type="button"
                  onClick={() => {
                    setIsRecovering(true);
                    setRecoveryStep(1);
                    setRecoveryError('');
                  }}
                  className="text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors"
                >
                  Forgot PIN?
                </button>
              </div>
              <input 
                type="password" 
                required
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="Enter 4-digit PIN" 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-shadow tracking-widest text-lg" 
              />
            </div>

            {error && !errorMsg && (
              <p className="text-sm text-red-600 font-medium text-center bg-red-50 p-2 rounded-lg">
                Invalid mobile number or PIN. Try again.
              </p>
            )}
            
            {errorMsg && (
              <p className="text-sm text-red-600 font-medium text-center bg-red-50 p-2 rounded-lg">
                {errorMsg}
              </p>
            )}

            <button 
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold py-3.5 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              Secure Login <LogIn className="w-5 h-5" />
            </button>
          </form>

          <div className="mt-8 p-4 bg-slate-100 rounded-xl border border-slate-200 text-sm text-slate-600 text-center">
            <p className="font-bold text-slate-800 mb-2">Demo Credentials</p>
            <p>Admin: <strong>9999999999</strong> / 1234</p>
            <p>Site Incharge: <strong>9876543210</strong> / 1234</p>
            <p>Munshi: <strong>9876543213</strong> / 1234</p>
          </div>
        </div>
      </div>
    </div>
  );
}
