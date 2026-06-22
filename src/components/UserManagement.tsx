import React, { useState } from 'react';
import { useAppContext } from '../store';
import { Users, Shield, PlusCircle, Lock, Edit3, Trash2, Power } from 'lucide-react';
import { Role } from '../types';

import { resizeImage } from '../lib/utils';

export function UserManagement() {
  const { state, addUser, toggleUserStatus, deleteUser, updateUser } = useAppContext();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    pin: '',
    role: 'Munshi' as Role,
    assignedProjectId: 'all',
    addressProof: ''
  });

  const [cashModal, setCashModal] = useState<{isOpen: boolean, userId: string | null, userName: string, amount: string}>({ isOpen: false, userId: null, userName: '', amount: '' });
  const [projectModal, setProjectModal] = useState<{isOpen: boolean, userId: string | null, userName: string, assignedProjects: string[]}>({ isOpen: false, userId: null, userName: '', assignedProjects: [] });
  const [ledgerModal, setLedgerModal] = useState<{isOpen: boolean, userId: string | null, userName: string}>({ isOpen: false, userId: null, userName: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.pin) return;

    addUser({
      name: formData.name,
      phone: formData.phone,
      pin: formData.pin,
      role: formData.role,
      assignedProjects: formData.assignedProjectId === 'all' ? [] : [formData.assignedProjectId],
      addressProof: formData.addressProof
    });

    setFormData({ name: '', phone: '', pin: '', role: 'Munshi', assignedProjectId: 'all', addressProof: '' });
  };

  const permissionsMatrix = [
    { role: 'Admin', access: 'Web + Mobile', desc: 'Full Access. Manage users, projects, budgets.', lock: 'No restrictions (Permanent)' },
    { role: 'Office Staff', access: 'Web Only', desc: 'Monitor multi-sites, cross-checking, edits.', lock: 'No restrictions + Edit Audit logs' },
    { role: 'Site Incharge', access: 'Web + Mobile', desc: 'Site progress, bill approvals, verification.', lock: '5-Day Edit Window' },
    { role: 'Munshi', access: 'Mobile Only', desc: 'Field entry (attendance, daily material).', lock: '24-Hour Edit Lock' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Staff & Permissions</h1>
        <p className="text-slate-500 mt-1">Manage platform access, assigned projects, and system roles.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Users List & Creation Form */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-900 p-5 text-white border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2"><PlusCircle className="w-5 h-5 text-amber-500" /> Onboard New User</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 xl:grid-cols-6 gap-4 items-end bg-slate-50">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase">Full Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Ramesh Singh" className="w-full bg-white border border-slate-300 rounded p-2.5 text-sm outline-none focus:border-amber-500" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase">Mobile Number</label>
                <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="10-digit number" className="w-full bg-white border border-slate-300 rounded p-2.5 text-sm outline-none focus:border-amber-500" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase">Login PIN</label>
                <input required type="text" value={formData.pin} onChange={e => setFormData({...formData, pin: e.target.value})} placeholder="4-digit PIN" className="w-full bg-white border border-slate-300 rounded p-2.5 text-sm outline-none focus:border-amber-500" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase">System Role</label>
                <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})} className="w-full bg-white border border-slate-300 rounded p-2.5 text-sm outline-none focus:border-amber-500">
                  <option value="Munshi">Munshi / Mate</option>
                  <option value="Site Incharge">Site Incharge</option>
                  <option value="Office Staff">Office Staff</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              {(formData.role === 'Munshi' || formData.role === 'Site Incharge') && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase">Assign Project</label>
                  <select value={formData.assignedProjectId} onChange={e => setFormData({...formData, assignedProjectId: e.target.value})} className="w-full bg-white border border-slate-300 rounded p-2.5 text-sm outline-none focus:border-amber-500">
                    <option value="all">Unassigned / Default</option>
                    {state.projects.filter(p => p.status === 'Active').map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="space-y-2 xl:col-span-2">
                <label className="text-xs font-bold text-slate-600 uppercase">Address Proof (Optional)</label>
                <div className="flex items-center gap-2">
                  <input type="file" accept="image/*,.pdf" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const base64 = await resizeImage(file);
                      setFormData({...formData, addressProof: base64});
                    }
                  }} className="text-sm file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                  {formData.addressProof && <span className="text-xs text-emerald-600 font-bold shrink-0">Attached ✓</span>}
                </div>
              </div>
              <div className="xl:col-span-1 border-t sm:border-t-0 pt-4 sm:pt-0 pb-1 mt-auto">
                <button type="submit" className="w-full px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold rounded shadow-sm text-sm transition-colors border border-amber-500/50">
                  Create User
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">Active Directory ({state.users.length})</h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto no-scrollbar">
              {state.users.map(user => {
                const isFieldRole = user.role === 'Munshi' || user.role === 'Site Incharge';
                const assignedCount = user.assignedProjects.length;
                return (
                  <div key={user.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center border border-slate-200 shrink-0">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{user.name}</p>
                        <p className="text-xs text-slate-500">
                          {user.phone} 
                          {user.addressProof && <a href={user.addressProof} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline ml-2">ID Proof</a>}
                        </p>
                      </div>
                    </div>
                    <div className="text-center">
                      <span className={`text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded ${user.role === 'Admin' ? 'bg-indigo-100 text-indigo-700' : user.role === 'Office Staff' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'}`}>
                        {user.role}
                      </span>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      {isFieldRole && (
                        <div className="bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg flex items-center gap-3">
                          <div 
                            className="text-left cursor-pointer hover:opacity-80"
                            onClick={() => setLedgerModal({ isOpen: true, userId: user.id, userName: user.name })}
                          >
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider hover:text-amber-600 transition-colors">Cash Balance (View)</p>
                            <p className={`text-sm font-bold ${(user.pettyCashBalance || 0) < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                              ₹ {(user.pettyCashBalance || 0).toLocaleString()}
                            </p>
                          </div>
                          <button
                            onClick={() => setCashModal({ isOpen: true, userId: user.id, userName: user.name, amount: '' })}
                            className="bg-amber-100 hover:bg-amber-200 text-amber-700 p-1.5 rounded-md transition-colors"
                            title="Add / Withdraw Cash"
                          >
                            <PlusCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      <div className="text-xs text-slate-500 ml-2 mr-2 min-w-[120px]">
                        {isFieldRole ? (
                          <button
                            onClick={() => setProjectModal({ isOpen: true, userId: user.id, userName: user.name, assignedProjects: [...user.assignedProjects] })}
                            className={`w-full bg-white border p-1 rounded text-xs outline-none hover:bg-slate-50 ${assignedCount > 0 ? 'border-amber-400 font-medium text-amber-700' : 'border-slate-200'}`}
                          >
                            {assignedCount === 0 ? 'Unassigned' : assignedCount === 1 ? state.projects.find(p => p.id === user.assignedProjects[0])?.name || '1 Site' : `${assignedCount} Sites Assigned`}
                          </button>
                        ) : (
                          <span className="font-medium bg-slate-100 px-2 py-1 rounded block text-center">All Sites</span>
                        )}
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded ${user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {user.status}
                      </span>
                      {user.id !== 'u-admin' && (
                        <div className="flex items-center gap-1 border-l border-slate-200 pl-4 ml-1">
                          <button 
                            onClick={() => toggleUserStatus(user.id)}
                            className={`p-1.5 rounded-md transition-colors ${user.status === 'Active' ? 'text-amber-600 hover:bg-amber-50' : 'text-green-600 hover:bg-green-50'}`}
                            title={user.status === 'Active' ? 'Deactivate User' : 'Activate User'}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
                                deleteUser(user.id);
                              }
                            }}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Matrix Helper Card */}
        <div className="space-y-6">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-indigo-900">Permission Matrix</h3>
            </div>
            <div className="space-y-4">
              {permissionsMatrix.map((matrix, idx) => (
                <div key={idx} className="bg-white border border-indigo-50 rounded-lg p-3 shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                     <span className="font-bold text-slate-800 text-sm">{matrix.role}</span>
                     <span className="text-[9px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase tracking-wider">{matrix.access}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">{matrix.desc}</p>
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-start gap-1.5 text-xs text-red-600 font-medium">
                     <Lock className="w-3.5 h-3.5 shrink-0" />
                     {matrix.lock}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Cash Issue Modal */}
      {cashModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-1">Issue Petty Cash</h3>
            <p className="text-sm text-slate-500 mb-4">Add or withdraw cash for <span className="font-semibold text-slate-700">{cashModal.userName}</span>.</p>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              if (cashModal.amount && cashModal.userId && !isNaN(Number(cashModal.amount))) {
                const user = state.users.find(u => u.id === cashModal.userId);
                if (user) {
                  updateUser(user.id, { pettyCashBalance: (user.pettyCashBalance || 0) + Number(cashModal.amount) });
                }
                setCashModal({ isOpen: false, userId: null, userName: '', amount: '' });
              }
            }}>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase">Amount (₹)</label>
                  <input 
                    autoFocus
                    required 
                    type="number" 
                    value={cashModal.amount} 
                    onChange={e => setCashModal({...cashModal, amount: e.target.value})} 
                    placeholder="e.g. 5000 or -1000" 
                    className="w-full bg-white border border-slate-300 rounded p-2.5 outline-none focus:border-amber-500 mt-1" 
                  />
                  <p className="text-xs text-slate-400 mt-1">Use negative value to withdraw cash.</p>
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button 
                  type="button" 
                  onClick={() => setCashModal({ isOpen: false, userId: null, userName: '', amount: '' })}
                  className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 rounded shadow-sm transition-colors"
                >
                  Confirm Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Project Assignment Modal */}
      {projectModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-1">Assign Projects</h3>
            <p className="text-sm text-slate-500 mb-4">Select sites for <span className="font-semibold text-slate-700">{projectModal.userName}</span>.</p>
            
            <div className="space-y-2 mb-6 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
              {state.projects.filter(p => p.status === 'Active').map(p => {
                const isSelected = projectModal.assignedProjects.includes(p.id);
                return (
                  <label key={p.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${isSelected ? 'border-amber-400 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-amber-500 rounded border-slate-300 focus:ring-amber-500" 
                      checked={isSelected}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setProjectModal({...projectModal, assignedProjects: [...projectModal.assignedProjects, p.id]});
                        } else {
                          setProjectModal({...projectModal, assignedProjects: projectModal.assignedProjects.filter(id => id !== p.id)});
                        }
                      }}
                    />
                    <span className={`text-sm font-medium ${isSelected ? 'text-amber-900' : 'text-slate-700'}`}>{p.name}</span>
                  </label>
                );
              })}
              {state.projects.filter(p => p.status === 'Active').length === 0 && (
                 <p className="text-sm text-slate-500 text-center py-4">No active projects available.</p>
              )}
            </div>
            <div className="flex gap-3 justify-end">
              <button 
                type="button" 
                onClick={() => setProjectModal({ isOpen: false, userId: null, userName: '', assignedProjects: [] })}
                className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={() => {
                   if (projectModal.userId) {
                     updateUser(projectModal.userId, { assignedProjects: projectModal.assignedProjects });
                   }
                   setProjectModal({ isOpen: false, userId: null, userName: '', assignedProjects: [] });
                }}
                className="px-4 py-2 font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 rounded shadow-sm transition-colors"
              >
                Save Assignments
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Petty Cash Ledger Modal */}
      {ledgerModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-in zoom-in-95 duration-200 border border-slate-200 flex flex-col max-h-[85vh]">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50 rounded-t-xl">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Petty Cash Ledger</h3>
                <p className="text-xs text-slate-500 font-medium">History for {ledgerModal.userName}</p>
              </div>
              <button onClick={() => setLedgerModal({ isOpen: false, userId: null, userName: '' })} className="text-slate-500 hover:text-slate-800 bg-slate-200 rounded-full w-8 h-8 flex items-center justify-center font-bold">×</button>
            </div>
            
            <div className="flex-1 overflow-y-auto w-full no-scrollbar p-0">
              {(() => {
                const expenses = state.projects.flatMap(p => 
                  (p.expenseItems || [])
                  .filter(e => e.submittedById === ledgerModal.userId || e.submittedBy === ledgerModal.userName)
                  .map(e => ({ ...e, type: 'expense' as const, projectName: p.name }))
                );
                const advances = state.projects.flatMap(p => 
                  (p.advanceHistory || [])
                  .filter(a => a.userId === ledgerModal.userId || a.userName === ledgerModal.userName)
                  .map(a => ({ ...a, type: 'advance' as const, projectName: p.name }))
                );
                
                const combined = [...expenses, ...advances].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                let runningBal = state.users.find(u => u.id === ledgerModal.userId)?.pettyCashBalance || 0;

                if (combined.length === 0) {
                  return <div className="p-8 text-center text-slate-500 text-sm">No transaction history found for this user.</div>;
                }

                return (
                  <div className="divide-y divide-slate-100 p-2">
                    {combined.map((item, idx) => {
                       const isAdvance = item.type === 'advance';
                       return (
                         <div key={item.id || idx} className="p-3">
                           <div className="flex justify-between items-start mb-1">
                             <div>
                               <p className="font-bold text-sm text-slate-800">{isAdvance ? 'Advance Received' : (item as any).itemName}</p>
                               <p className="text-[11px] text-slate-500 font-medium truncate w-48" title={isAdvance ? (item as any).note : (item as any).vendor || (item as any).category}>
                                  {item.projectName} • {isAdvance ? (item as any).note : (item as any).vendor || (item as any).category}
                               </p>
                             </div>
                             <p className={`font-bold text-sm whitespace-nowrap ${isAdvance ? 'text-emerald-600' : 'text-slate-700'}`}>
                               {isAdvance ? '+' : '-'} ₹{item.amount.toLocaleString()}
                             </p>
                           </div>
                           <p className="text-[10px] text-slate-400">{new Date(item.date).toLocaleDateString()}</p>
                         </div>
                       );
                    })}
                  </div>
                );
              })()}
            </div>
            
            <div className="p-4 border-t bg-slate-50 rounded-b-xl flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Current Balance</span>
              <span className={`text-lg font-bold ${(state.users.find(u => u.id === ledgerModal.userId)?.pettyCashBalance || 0) < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                 ₹ {(state.users.find(u => u.id === ledgerModal.userId)?.pettyCashBalance || 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
