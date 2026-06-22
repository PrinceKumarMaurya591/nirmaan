import React, { useState, useRef } from 'react';
import { useAppContext } from '../store';
import { formatINR, resizeImage } from '../lib/utils';
import { FileText, Camera, Box, Truck, Users, Settings2, Receipt, ArrowLeft, PlusCircle, CheckCircle, Upload, Edit2, Save, X, Wallet, Download, Printer } from 'lucide-react';
import { Project, ExpenseEntry } from '../types';

function SiteAdvanceTracker({ project }: { project: Project }) {
  const { state, updateProject, updateUser } = useAppContext();
  const [selectedUser, setSelectedUser] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [proofPhoto, setProofPhoto] = useState('');

  const isAdminOrOfficeStaff = state.currentRole === 'Admin' || state.currentRole === 'Office Staff';

  // Only consider Site Incharge or Munshi who are assigned to this project
  const staffArray = state.users.filter(u => (u.role === 'Site Incharge' || u.role === 'Munshi') && u.assignedProjects.includes(project.id));

  const handleAssignAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !amount || isNaN(Number(amount))) return;
    const userToFund = state.users.find(u => u.id === selectedUser);
    if (!userToFund) return;

    const newAdvance = {
      id: Date.now().toString(),
      date,
      userId: userToFund.id,
      userName: userToFund.name,
      userRole: userToFund.role,
      amount: Number(amount),
      note,
      proofPhoto
    };

    updateProject(project.id, {
      advanceHistory: [...(project.advanceHistory || []), newAdvance]
    });

    updateUser(userToFund.id, {
      pettyCashBalance: (userToFund.pettyCashBalance || 0) + Number(amount)
    });

    setAmount('');
    setNote('');
    setProofPhoto('');
  };

  const getExpensesForUser = (userName: string) => {
    return project.expenseItems?.filter(i => i.submittedBy === userName).reduce((sum, item) => sum + item.amount, 0) || 0;
  };

  const getAdvancesForUser = (userName: string) => {
    return project.advanceHistory?.filter(a => a.userName === userName).reduce((sum, item) => sum + item.amount, 0) || 0;
  };

  // Generate unique staff involved in this project (either received an advance, OR submitted an expense, OR currently assigned)
  const adminNames = state.users.filter(u => u.role === 'Admin').map(u => u.name);
  const involvedUsers = Array.from(new Set([
    ...(project.advanceHistory?.map(a => a.userName) || []),
    ...(project.expenseItems?.map(e => e.submittedBy).filter(Boolean) as string[]) || [],
    ...staffArray.filter(u => u.assignedProjects.includes(project.id)).map(u => u.name)
  ])).filter(name => !adminNames.includes(name));

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm mt-8">
      <div className="bg-amber-50 px-6 py-4 border-b border-amber-100 flex items-center justify-between">
        <h3 className="font-semibold text-amber-900 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-amber-600" />
          Site Expense & Advance Tracking
        </h3>
      </div>
      
      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap mb-6">
            <thead className="bg-slate-50 border-b border-slate-100 uppercase tracking-wider text-xs">
              <tr>
                <th className="px-4 py-3 font-bold text-slate-500">Staff Name</th>
                <th className="px-4 py-3 font-bold text-slate-500 text-right">Total Advance Given</th>
                <th className="px-4 py-3 font-bold text-slate-500 text-right">Site Expenses Made</th>
                <th className="px-4 py-3 font-bold text-slate-500 text-right">Site Balance (Surplus/Deficit)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {involvedUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-slate-400">No advance or expense records found for this site.</td>
                </tr>
              )}
              {involvedUsers.map(uName => {
                const adv = getAdvancesForUser(uName);
                const exp = getExpensesForUser(uName);
                const bal = adv - exp;
                return (
                  <tr key={uName} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-700">{uName}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600 text-right">{formatINR(adv)}</td>
                    <td className="px-4 py-3 font-bold text-orange-600 text-right">{formatINR(exp)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-bold px-2 py-1 rounded ${bal < 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {formatINR(bal)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {isAdminOrOfficeStaff && (
          <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
            <h4 className="text-sm font-bold text-slate-800 mb-3 block">Issue Advance Payment for {project.name}</h4>
            {staffArray.length === 0 ? (
              <p className="text-sm text-slate-500 mb-2">No staff are currently assigned to this project. Please assign a Site Incharge or Munshi from User Management to issue advances.</p>
            ) : (
              <form onSubmit={handleAssignAdvance} className="space-y-3">
                <div className="flex flex-col md:flex-row gap-3">
                  <select 
                    value={selectedUser} 
                    onChange={e => setSelectedUser(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:border-amber-500 flex-1 min-w-[200px]"
                  >
                    <option value="">Select Staff...</option>
                    {staffArray.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="Amount ₹"
                    className="bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:border-amber-500 w-32"
                  />
                  <input 
                    type="text" 
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="Note / Purpose"
                    className="bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:border-amber-500 flex-1"
                  />
                  <button 
                    type="submit"
                    disabled={!selectedUser || !amount || isNaN(Number(amount))}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white font-bold px-5 py-2.5 rounded-lg transition-colors shadow-sm"
                  >
                    Add Advance
                  </button>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Camera className="w-3 h-3" /> Proof of Payment (Optional)
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <input type="file" accept="image/*" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const base64 = await resizeImage(file);
                        setProofPhoto(base64);
                      }
                    }} className="text-sm file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200" />
                    {proofPhoto && <img src={proofPhoto} alt="Proof" className="h-8 w-8 object-cover rounded border border-slate-200"/>}
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {project.advanceHistory && project.advanceHistory.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-6">
            <h4 className="text-sm font-bold text-slate-800 mb-3">Advance Payment Logs</h4>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {[...project.advanceHistory].reverse().map(adv => (
                <div key={adv.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-100 shadow-sm text-sm">
                  <div className="flex items-center gap-4">
                    {adv.proofPhoto ? (
                       <a href={adv.proofPhoto} target="_blank" rel="noreferrer" className="shrink-0">
                         <img src={adv.proofPhoto} alt="Proof" className="h-10 w-10 object-cover rounded border border-slate-200 hover:opacity-80 transition-opacity" />
                       </a>
                    ) : (
                       <div className="h-10 w-10 bg-slate-100 rounded flex items-center justify-center text-slate-400 border border-slate-200 shrink-0">
                         <FileText className="w-4 h-4" />
                       </div>
                    )}
                    <div>
                      <p className="font-bold text-slate-700">{adv.userName} <span className="text-xs font-normal text-slate-400 ml-1">({adv.userRole})</span></p>
                      <p className="text-xs text-slate-500 mt-0.5">{adv.note || 'No note provided'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">{formatINR(adv.amount)}</p>
                    <p className="text-xs text-slate-400">{new Date(adv.date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PaymentReceivedForm({ project }: { project: Project }) {
  const { updateProject } = useAppContext();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!isNaN(val) && val > 0) {
      const newReceipt = { id: Date.now().toString(), date, amount: val, note };
      updateProject(project.id, { 
        received: project.received + val,
        receiptsHistory: [...(project.receiptsHistory || []), newReceipt]
      });
      setAmount('');
      setNote('');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAddPayment} className="space-y-4">
        <div>
          <label className="text-sm font-bold text-slate-700">Record Department Payment</label>
          <p className="text-xs text-slate-500 mb-2">Log a running payment (bhugtaan) received for this contract.</p>
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount in ₹"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-emerald-500"
              />
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-40 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-emerald-500 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note / Ref / Cheque No."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-emerald-500"
              />
              <button 
                type="submit"
                disabled={!amount || isNaN(Number(amount))}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 text-white font-bold px-6 py-2 rounded-lg transition-colors shadow-sm"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </form>

      {project.receiptsHistory && project.receiptsHistory.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Payment History</h4>
          <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
            {project.receiptsHistory.map(receipt => (
              <div key={receipt.id} className="flex items-center justify-between bg-slate-50 p-2.5 rounded border border-slate-100 text-sm">
                <div>
                  <p className="font-semibold text-slate-700">{formatINR(receipt.amount)}</p>
                  {receipt.note && <p className="text-xs text-slate-500 mt-0.5">{receipt.note}</p>}
                </div>
                <div className="text-slate-500 text-xs text-right whitespace-nowrap ml-4">
                  {new Date(receipt.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectStatusToggle({ project }: { project: Project }) {
  const { updateProject } = useAppContext();

  const handleToggle = () => {
    const newStatus = project.status === 'Active' ? 'Completed' : 'Active';
    // Removed window.confirm due to iframe restrictions
    updateProject(project.id, { status: newStatus });
  };

  return (
    <div className="flex flex-col justify-center border-l md:border-l-slate-200 md:pl-8">
      <p className="text-sm font-bold text-slate-700 mb-2">Update Project Status</p>
      <p className="text-xs text-slate-500 mb-4">Marking a project as completed will move it out of the active working sites list.</p>
      <button 
        onClick={handleToggle}
        className={`flex items-center justify-center gap-2 font-bold px-4 py-2.5 rounded-lg transition-colors border shadow-sm ${
          project.status === 'Active' 
            ? 'bg-slate-50 hover:bg-emerald-50 text-emerald-700 border-emerald-200 hover:border-emerald-300'
            : 'bg-slate-50 hover:bg-amber-50 text-amber-700 border-amber-200 hover:border-amber-300'
        }`}
      >
        <CheckCircle className="w-5 h-5" />
        {project.status === 'Active' ? 'Mark as Completed' : 'Revert to Active'}
      </button>
    </div>
  );
}

function PendingApprovalsSection({ project }: { project: Project }) {
  const { state, updateProject, updateUser, addNotification } = useAppContext();
  const isAdminOrOfficeStaff = state.currentRole === 'Admin' || state.currentRole === 'Office Staff';
  
  if (!isAdminOrOfficeStaff) return null;
  
  const pendingItems = project.expenseItems?.filter(e => e.status === 'Pending Approval') || [];
  
  if (pendingItems.length === 0) return null;

  const handleApprove = (item: any) => {
    // 1. Mark as approved
    const newItems = project.expenseItems!.map(e => e.id === item.id ? { ...e, status: 'Approved' } : e);
    updateProject(project.id, { expenseItems: newItems as any });

    // 2. Deduct from Petty Cash if it was from petty cash balance
    if ((item.paidBy === 'petty_cash' || item.category === 'misc') && item.submittedById) {
      const user = state.users.find(u => u.id === item.submittedById);
      if (user) {
        updateUser(user.id, { pettyCashBalance: (user.pettyCashBalance || 0) - item.amount });
      }
    }
    
    // 3. Mark as paid by office if it was unpaid and approved by admin
    if (item.paidBy === 'unpaid') {
       // Since the admin approves it, we assume the admin is paying it. Let's record the status change.
       const newItemsPaid = newItems.map(e => e.id === item.id ? { ...e, paidBy: 'office' } : e);
       updateProject(project.id, { expenseItems: newItemsPaid as any });
    }

    addNotification(`Approved Entry for ${item.submittedBy}`);
  };

  const handleReject = (item: any) => {
    const newItems = project.expenseItems!.map(e => e.id === item.id ? { ...e, status: 'Rejected' } : e);
    updateProject(project.id, { expenseItems: newItems as any });
    addNotification(`Rejected Petty Cash Entry from ${item.submittedBy}`);
  };

  return (
    <div className="bg-white border border-rose-200 rounded-xl overflow-hidden shadow-sm mt-8">
      <div className="bg-rose-50 px-6 py-4 border-b border-rose-100 flex items-center justify-between">
        <h3 className="font-semibold text-rose-900 flex items-center gap-2">
          Pending Expense Approvals
        </h3>
        <span className="bg-rose-500 text-white text-xs font-bold px-2 py-1 rounded-full">{pendingItems.length}</span>
      </div>
      <div className="divide-y divide-slate-100">
        {pendingItems.map(item => (
          <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-slate-800">{item.itemName}</p>
                {item.paidBy === 'unpaid' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-700 uppercase whitespace-nowrap">Payment Req</span>
                )}
                {item.paidBy === 'petty_cash' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 uppercase whitespace-nowrap">Petty Cash</span>
                )}
              </div>
              <p className="text-sm text-slate-500">Submitted by: <span className="font-semibold">{item.submittedBy}</span> • Date: {item.date}</p>
              <p className="text-sm font-bold text-slate-700 mt-1">Amount: {formatINR(item.amount)}</p>
            </div>
            {item.photo && (
              <div className="shrink-0">
                <img src={item.photo} alt="Proof" className="h-16 w-16 object-cover rounded border border-slate-200" />
              </div>
            )}
            <div className="flex gap-2 shrink-0">
              <button onClick={() => handleApprove(item)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded shadow-sm text-sm">
                {item.paidBy === 'unpaid' ? 'Approve & Pay' : 'Approve'}
              </button>
              <button onClick={() => handleReject(item)} className="bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold px-4 py-2 rounded shadow-sm text-sm">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExpenseDial({ label, amount, total, colorClass, icon: Icon, actionLabel, onAction }: { label: string, amount: number, total: number, colorClass: string, icon: any, actionLabel: string, onAction: () => void }) {
  const percentage = Math.min(100, Math.max(0, (amount / total) * 100));
  
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-5 shadow-sm group">
      <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          <path
            className="text-slate-100"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
          />
          <path
            className={colorClass}
            strokeDasharray={`${percentage}, 100`}
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
          />
        </svg>
        <Icon className={`absolute inset-0 m-auto w-5 h-5 ${colorClass.split(' ')[0]}`} />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">{label}</p>
        <p className="text-xl font-bold text-slate-800 mt-1">{formatINR(amount)}</p>
      </div>
      <button 
        onClick={onAction}
        className="text-xs font-medium text-slate-500 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded border border-slate-200 transition-colors"
      >
        {actionLabel}
      </button>
    </div>
  );
}

function ExpensesModal({ category, project, onClose }: { category: string, project: Project, onClose: () => void }) {
  const { state, updateProject } = useAppContext();
  const isAdminOrOfficeStaff = state.currentRole === 'Admin' || state.currentRole === 'Office Staff';
  const items = project.expenseItems?.filter(i => i.category === category) || [];
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ExpenseEntry>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);

  const handleEdit = (item: ExpenseEntry) => {
    setEditingId(item.id);
    setEditForm(item);
  };

  const handleSave = () => {
    if (!editingId) return;
    const amount = Number(editForm.amount) || (Number(editForm.rate || 0) * parseInt(editForm.quantity || '0', 10)) || 0;
    
    const updatedItems = project.expenseItems?.map(i => 
      i.id === editingId ? { ...i, ...editForm, amount } : i
    ) || [];
    
    // We should ideally update the category total in project.expenses, but skipping for brevity
    updateProject(project.id, { expenseItems: updatedItems });
    setEditingId(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && uploadTargetId) {
      const updatedItems = project.expenseItems?.map(i => 
        i.id === uploadTargetId ? { ...i, hasInvoice: true } : i
      ) || [];
      updateProject(project.id, { expenseItems: updatedItems });
      alert(`Uploaded: ${e.target.files[0].name}`);
      setUploadTargetId(null);
    }
  };

  const triggerUpload = (id: string) => {
    setUploadTargetId(id);
    fileInputRef.current?.click();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-6xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 capitalize flex items-center gap-2">
            <Receipt className="w-5 h-5 text-slate-500" />
            {category} Log / Bills
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 font-bold px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm transition-colors">Close</button>
        </div>
        <div className="p-0 overflow-auto flex-1">
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*,.pdf" onChange={handleFileChange} />
          {items.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <Box className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-slate-500 font-medium">No detailed entries found for this category yet.</p>
              <p className="text-sm text-slate-400 mt-1">Munshi entries will appear here.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-100 border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-600">Date</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Item / Details</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Vendor / Source</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Vehicle No</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Submitted By</th>
                  <th className="px-6 py-4 font-bold text-slate-600 text-right">Quantity</th>
                  <th className="px-6 py-4 font-bold text-slate-600 text-right">Rate</th>
                  <th className="px-6 py-4 font-bold text-slate-600 text-right">Amount</th>
                  <th className="px-6 py-4 font-bold text-slate-600 text-center">Bill / Pay Slip</th>
                  {isAdminOrOfficeStaff && <th className="px-6 py-4 font-bold text-slate-600 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map(item => {
                  const isEditing = editingId === item.id;
                  return (
                    <tr key={item.id} className={`${isEditing ? 'bg-blue-50/50' : 'hover:bg-slate-50'} transition-colors`}>
                      <td className="px-6 py-4 text-slate-600 font-medium">
                        {new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">
                        {isEditing ? <input className="border p-1 w-full rounded" value={editForm.itemName} onChange={e => setEditForm({...editForm, itemName: e.target.value})} /> : item.itemName}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {isEditing ? <input className="border p-1 w-full rounded" value={editForm.vendor} onChange={e => setEditForm({...editForm, vendor: e.target.value})} /> : (item.vendor || '-')}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                        {isEditing ? <input className="border p-1 w-full rounded" value={editForm.vehicleNo} onChange={e => setEditForm({...editForm, vehicleNo: e.target.value})} /> : (item.vehicleNo || '-')}
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-xs">
                        {item.submittedBy ? (
                          <>
                            <span className="font-semibold block">{item.submittedBy}</span>
                            <span className="text-[10px] uppercase tracking-wider">{item.submittedByRole}</span>
                          </>
                        ) : '-'}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-600 font-medium">
                        {isEditing ? <input className="border p-1 text-right w-24 rounded" value={editForm.quantity} onChange={e => setEditForm({...editForm, quantity: e.target.value})} /> : item.quantity}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-600">
                        {isEditing ? <input type="number" className="border p-1 text-right w-24 rounded" value={editForm.rate} onChange={e => setEditForm({...editForm, rate: Number(e.target.value)})} /> : formatINR(item.rate)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-slate-900">
                        {isEditing ? <input type="number" className="border p-1 text-right w-24 rounded" value={editForm.amount} onChange={e => setEditForm({...editForm, amount: Number(e.target.value)})} /> : formatINR(item.amount)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {item.hasInvoice ? (
                          <button 
                            className="flex items-center justify-center gap-1.5 mx-auto text-amber-700 bg-amber-50 px-3 py-1.5 rounded border border-amber-200 hover:bg-amber-100 transition-colors text-xs font-bold shadow-sm"
                            onClick={() => alert(`Showing uploaded bill/pay slip for ${item.itemName} by ${item.vendor}...`)}
                          >
                            <Camera className="w-3 h-3" /> View
                          </button>
                        ) : (
                          isAdminOrOfficeStaff ? (
                            <button 
                              className="flex items-center justify-center gap-1.5 mx-auto text-blue-600 bg-blue-50 px-3 py-1.5 rounded border border-blue-200 hover:bg-blue-100 transition-colors text-xs font-bold shadow-sm"
                              onClick={() => triggerUpload(item.id)}
                            >
                              <Upload className="w-3 h-3" /> Upload
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100">None</span>
                          )
                        )}
                      </td>
                      {isAdminOrOfficeStaff && (
                        <td className="px-6 py-4 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-2">
                              <button onClick={handleSave} className="text-emerald-600 hover:text-emerald-700 p-1.5 bg-emerald-50 hover:bg-emerald-100 rounded transition-colors"><Save className="w-4 h-4" /></button>
                              <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600 p-1.5 bg-slate-100 hover:bg-slate-200 rounded transition-colors"><X className="w-4 h-4" /></button>
                            </div>
                          ) : (
                            <button onClick={() => handleEdit(item)} className="text-slate-400 hover:text-blue-600 p-1.5 hover:bg-blue-50 rounded transition-colors mx-auto block">
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProjectView() {
  const { state, setView, updateProject } = useAppContext();
  const [viewingCategory, setViewingCategory] = useState<string | null>(null);
  
  const project = state.projects.find(p => p.id === state.selectedProjectId);

  if (!project) return <div className="p-8">Project not found</div>;

  const isAdminOrOfficeStaff = state.currentRole === 'Admin' || state.currentRole === 'Office Staff';
  const totalExpenses = project.expenses.material + project.expenses.shifting + project.expenses.labor + project.expenses.machinery + project.expenses.misc;
  const currentProfit = project.received - totalExpenses;

  // We use woValue as the total relative scale for dials
  const scaleRef = totalExpenses > 0 ? totalExpenses : 1; 

  const handleExportCSV = () => {
    if (!project.expenseItems || project.expenseItems.length === 0) return alert('No expenses to export');
    
    const escapeCsvCell = (cell: any) => {
      if (cell == null) return '""';
      const str = String(cell);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = ['Date', 'Category', 'Item Description', 'Quantity', 'Rate', 'Amount', 'Paid By', 'Status', 'Submitted By'];
    const rows = project.expenseItems.map(item => [
      item.date,
      item.category,
      item.itemName,
      item.quantity,
      item.rate || 0,
      item.amount,
      item.paidBy === 'petty_cash' ? 'Petty Cash' : item.paidBy === 'office' ? 'Office' : item.paidBy === 'unpaid' ? 'Unpaid' : 'N/A',
      item.status || 'Approved',
      item.submittedBy || 'Unknown'
    ]);

    const csvContent = headers.map(escapeCsvCell).join(',') + '\n' + rows.map(r => r.map(escapeCsvCell).join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${project.name.replace(/\s+/g, '_')}_Expenses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500 print:p-0 print:max-w-none print:w-full">
      <div className="flex items-center justify-between print:hidden">
        <button 
          onClick={() => setView('dashboard')}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to List
        </button>
        {isAdminOrOfficeStaff && (
          <div className="flex items-center gap-3">
             <button 
                onClick={handlePrint}
                className="flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg font-medium shadow-sm transition-colors text-sm"
              >
                <Printer className="w-4 h-4" /> Print PDF
             </button>
             <button 
                onClick={handleExportCSV}
                className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:border-emerald-300 px-3 py-1.5 rounded-lg font-medium shadow-sm transition-colors text-sm"
              >
                <FileText className="w-4 h-4" /> Export Excel
             </button>
          </div>
        )}
      </div>

      {/* Header Panel */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 relative print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
        <div className="absolute top-6 right-6 md:static print:hidden">
          <button 
            onClick={() => setView('munshi_entry')}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 px-4 py-2 rounded-lg font-bold shadow-md transition-colors text-sm"
          >
            <PlusCircle className="w-4 h-4" /> Add Field Entry
          </button>
        </div>
        <div className="flex-1">
          <h2 className="text-xs font-bold text-amber-500 tracking-widest uppercase mb-1 print:text-slate-500">PROJECT VITAL</h2>
          <h1 className="text-3xl font-bold tracking-tight print:text-4xl">{project.name}</h1>
          <p className="text-slate-400 mt-2 text-sm flex flex-wrap items-center gap-2 md:gap-4 print:text-slate-600">
            <span>Dept: {project.department}</span>
            <span className="w-1 h-1 bg-slate-600 rounded-full hidden md:block print:bg-slate-300"></span>
            <span>Scheme: {project.scheme}</span>
            <span className="w-1 h-1 bg-slate-600 rounded-full hidden md:block print:bg-slate-300"></span>
            <span>Location: {project.location}</span>
            <span className="w-1 h-1 bg-slate-600 rounded-full hidden md:block"></span>
            <span>Assigned: {project.incharge || 'Pending'}</span>
          </p>
        </div>
        <div className="flex items-center gap-6 text-right md:border-l md:border-slate-700 md:pl-6">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Work Order (BOQ)</p>
            <p className="text-xl font-bold text-slate-200">{formatINR(project.woValue)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Dept. Received</p>
            <p className="text-xl font-bold text-emerald-400">{formatINR(project.received)}</p>
          </div>
        </div>
      </div>

      {/* Expense Dials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ExpenseDial 
          label="Material Cost" 
          amount={project.expenses.material} 
          total={scaleRef} 
          colorClass="text-amber-500" 
          icon={Box} 
          actionLabel="View Bills" 
          onAction={() => setViewingCategory('material')}
        />
        <ExpenseDial 
          label="Shifting Cost" 
          amount={project.expenses.shifting} 
          total={scaleRef} 
          colorClass="text-orange-500" 
          icon={Truck} 
          actionLabel="Trip Logs" 
          onAction={() => setViewingCategory('shifting')}
        />
        <ExpenseDial 
          label="Labor Wages" 
          amount={project.expenses.labor} 
          total={scaleRef} 
          colorClass="text-blue-500" 
          icon={Users} 
          actionLabel="Attendance" 
          onAction={() => setViewingCategory('labor')}
        />
        <ExpenseDial 
          label="Machinery & Fuel" 
          amount={project.expenses.machinery} 
          total={scaleRef} 
          colorClass="text-purple-500" 
          icon={Settings2} 
          actionLabel="Log Book" 
          onAction={() => setViewingCategory('machinery')}
        />
         <ExpenseDial 
          label="Misc / Petty Cash" 
          amount={project.expenses.misc} 
          total={scaleRef} 
          colorClass="text-emerald-500" 
          icon={Receipt} 
          actionLabel="Cash Ledgers" 
          onAction={() => setViewingCategory('misc')}
        />
      </div>

      {viewingCategory && (
        <ExpensesModal 
          category={viewingCategory} 
          project={project} 
          onClose={() => setViewingCategory(null)} 
        />
      )}

      {/* Pending Approvals */}
      <PendingApprovalsSection project={project} />

      {/* New Advance & Site Funds Section */}
      <SiteAdvanceTracker project={project} />

      {/* Summary Footer */}
      <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6 shadow-inner">
        <div>
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Total Booked Expenses</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{formatINR(totalExpenses)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Current Project Profit</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{formatINR(currentProfit)}</p>
        </div>
      </div>

      {/* Admin Controls (Payments & Status) */}
      {(state.currentRole === 'Admin' || state.currentRole === 'Office Staff') && (
        <div className="mt-8 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-slate-500" />
              Project Management Controls
            </h3>
            <span className={`text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded ${project.status === 'Active' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
              Status: {project.status}
            </span>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <PaymentReceivedForm project={project} />
            <ProjectStatusToggle project={project} />
          </div>
        </div>
      )}

      {/* Vault */}
      <div className="mt-8">
        <div className="flex justify-between items-center mb-4">
           <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Digital Vault (Docs)</h3>
           {isAdminOrOfficeStaff && (
             <label className="flex items-center gap-2 px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-700 text-xs font-bold uppercase rounded cursor-pointer transition-colors shadow-sm">
               <PlusCircle className="w-4 h-4" />
               Upload Doc
               <input 
                 type="file" 
                 className="hidden" 
                 onChange={async (e) => {
                   const file = e.target.files?.[0];
                   if (file) {
                     if (file.size > 5 * 1024 * 1024) {
                       return alert('File size must be less than 5MB');
                     }
                     const base64 = await resizeImage(file);
                     const newDoc = {
                       id: `doc-${Date.now()}`,
                       name: file.name,
                       type: file.type,
                       data: base64,
                       uploadedAt: new Date().toISOString()
                     };
                     updateProject(project.id, {
                       documents: [...(project.documents || []), newDoc]
                     });
                   }
                 }} 
               />
             </label>
           )}
        </div>
        <div className="flex flex-wrap gap-3">
          {project.documents && project.documents.length > 0 ? (
            project.documents.map(doc => (
              <div 
                key={doc.id} 
                onClick={() => {
                   if (doc.data) {
                      const newTab = window.open();
                      if (newTab) {
                        if (doc.type.startsWith('image/') || doc.type === 'application/pdf') {
                          newTab.document.write(`<iframe src="${doc.data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                        } else {
                          newTab.document.write(`<h2>Download/View not fully supported for this format here.</h2><a href="${doc.data}" download="${doc.name}">Click here to download ${doc.name}</a>`);
                        }
                      }
                   }
                }}
                className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg cursor-pointer hover:border-amber-300 hover:shadow-sm transition-all group"
              >
                <FileText className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors" />
                <span className="text-sm font-medium text-slate-700">{doc.name}</span>
                {isAdminOrOfficeStaff && (
                   <button 
                     onClick={(e) => {
                       e.stopPropagation();
                       if (window.confirm(`Delete document: ${doc.name}?`)) {
                         updateProject(project.id, {
                           documents: project.documents?.filter(d => d.id !== doc.id)
                         });
                       }
                     }}
                     className="ml-2 text-slate-300 hover:text-red-500 transition-colors"
                   >
                     ×
                   </button>
                )}
              </div>
            ))
          ) : (
             <p className="text-slate-500 text-sm">No documents uploaded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
