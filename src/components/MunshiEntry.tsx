import React, { useState } from 'react';
import { Box, Truck, Users, Settings2, Receipt, Mic, Camera, FileCheck2, Save, History, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppContext } from '../store';

type Tab = 'material' | 'logistics' | 'labor' | 'machinery' | 'misc';

export function MunshiEntry() {
  const { state, setView, updateProject, updateUser } = useAppContext();
  const isAdminOrOffice = state.currentRole === 'Admin' || state.currentRole === 'Office Staff';
  const [activeTab, setActiveTab] = useState<Tab>(state.entryTab || 'material');
  const [selectedProjectIdForEntry, setSelectedProjectIdForEntry] = useState(state.selectedProjectId || '');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  React.useEffect(() => {
    if (state.entryTab) {
      setActiveTab(state.entryTab);
    }
  }, [state.entryTab]);

  const [logisticsForm, setLogisticsForm] = useState({
    vehicleType: 'Tractor Trolley',
    materialShifted: '',
    ratePerTrip: '',
    totalTrips: ''
  });

  const [laborList, setLaborList] = useState<{id: string, name: string, type: string, rate: number, status: string, advance: string}[]>([]);
  const [newLaborModal, setNewLaborModal] = useState(false);
  const [newLaborForm, setNewLaborForm] = useState({ name: '', type: 'Helper', rate: '400' });

  React.useEffect(() => {
    if (selectedProjectIdForEntry) {
      const p = state.projects.find(p => p.id === selectedProjectIdForEntry);
      if (p && p.labors) {
        setLaborList(p.labors.map(l => ({ ...l, status: '', advance: '' })));
      } else {
        setLaborList([]);
      }
    }
  }, [selectedProjectIdForEntry, state.projects]);

  const [machineryForm, setMachineryForm] = useState({
    machineName: 'JCB',
    customMachine: '',
    chargeType: 'hourly',
    startMeter: '',
    endMeter: '',
    workHoursOrDays: '',
    rate: '',
    fuelSlipAmount: '',
    litersFilled: ''
  });

  const [miscForm, setMiscForm] = useState({
    detail: '',
    amountPaid: ''
  });

  const handleLogisticsSave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;
    
    if (!logisticsForm.ratePerTrip || !logisticsForm.totalTrips) {
      return alert("Rate and Total Trips are required");
    }

    const amount = Number(logisticsForm.ratePerTrip) * Number(logisticsForm.totalTrips);
    
    const newItem = {
      id: `exp_${Date.now()}`,
      category: 'shifting' as any,
      date: new Date().toISOString().split('T')[0],
      itemName: `${logisticsForm.vehicleType} - ${logisticsForm.materialShifted || 'Shifting'}`,
      quantity: `${logisticsForm.totalTrips} Trips`,
      rate: Number(logisticsForm.ratePerTrip),
      amount: amount,
      vendor: '',
      vehicleNo: '',
      hasInvoice: false,
      submittedBy: state.currentUser?.name,
      submittedByRole: state.currentUser?.role
    };

    updateProject(project.id, { expenseItems: [...(project.expenseItems || []), newItem] });
    alert("Shifting Entry Saved Successfully!");
    setLogisticsForm({ vehicleType: 'Tractor Trolley', materialShifted: '', ratePerTrip: '', totalTrips: '' });
  };

  const handleLaborSave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;

    const presentLabors = laborList.filter(l => l.status === 'P');
    if (presentLabors.length === 0) return alert("No labor marked as present");

    const newItems: any[] = [];
    
    presentLabors.forEach(l => {
      newItems.push({
        id: `exp_${Date.now()}_${Math.random()}`,
        category: 'labor' as const,
        date: new Date().toISOString().split('T')[0],
        itemName: `${l.name} (${l.type}) - Daily Wage`,
        quantity: `1 Day`,
        rate: l.rate,
        amount: l.rate,
        vendor: '',
        vehicleNo: '',
        hasInvoice: false,
        submittedBy: state.currentUser?.name,
        submittedByRole: state.currentUser?.role
      });
      
      if (l.advance && Number(l.advance) > 0) {
        newItems.push({
          id: `exp_${Date.now()}_${Math.random()}`,
          category: 'misc' as const,
          date: new Date().toISOString().split('T')[0],
          itemName: `Advance to ${l.name}`,
          quantity: `1`,
          rate: Number(l.advance),
          amount: Number(l.advance),
          vendor: '',
          hasInvoice: false,
          submittedBy: state.currentUser?.name,
          submittedByRole: state.currentUser?.role
        });
        
        // Deduct advance from petty cash
        if (state.currentUser) {
           const currentBal = state.currentUser.pettyCashBalance || 0;
           updateUser(state.currentUser.id, { pettyCashBalance: currentBal - Number(l.advance) });
        }
      }
    });
    
    updateProject(project.id, { expenseItems: [...(project.expenseItems || []), ...newItems] });
    alert("Labor Entry Saved Successfully!");
    
    // Reset statuses
    setLaborList(laborList.map(l => ({ ...l, status: '', advance: '' })));
  };

  const handleMachinerySave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;

    if (!machineryForm.rate || !machineryForm.workHoursOrDays) return alert("Work hours/days and Rate are required");

    const amount = Number(machineryForm.rate) * Number(machineryForm.workHoursOrDays);
    const finalMachineName = machineryForm.machineName === 'Other' ? machineryForm.customMachine : machineryForm.machineName;
    
    const qtyStr = machineryForm.chargeType === 'hourly' ? `${machineryForm.workHoursOrDays} Hrs` : `${machineryForm.workHoursOrDays} Days`;

    const newItem = {
      id: `exp_${Date.now()}`,
      category: 'machinery' as const,
      date: new Date().toISOString().split('T')[0],
      itemName: `Machinery: ${finalMachineName}`,
      quantity: qtyStr,
      rate: Number(machineryForm.rate),
      amount: amount,
      vendor: '',
      vehicleNo: '',
      hasInvoice: false,
      submittedBy: state.currentUser?.name,
      submittedByRole: state.currentUser?.role
    };

    updateProject(project.id, { expenseItems: [...(project.expenseItems || []), newItem] });
    alert("Machinery Entry Saved Successfully!");
    
    setMachineryForm({ ...machineryForm, startMeter: '', endMeter: '', workHoursOrDays: '', rate: '', fuelSlipAmount: '', litersFilled: '' });
  };

  const handleMiscSave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;

    if (!miscForm.amountPaid || !miscForm.detail) return alert("Detail and Amount are required");

    const amount = Number(miscForm.amountPaid);
    const newItem = {
      id: `exp_${Date.now()}`,
      category: 'misc' as const,
      date: new Date().toISOString().split('T')[0],
      itemName: `Petty Cash: ${miscForm.detail}`,
      quantity: `1`,
      rate: amount,
      amount: amount,
      vendor: '',
      vehicleNo: '',
      hasInvoice: false,
      submittedBy: state.currentUser?.name,
      submittedByRole: state.currentUser?.role
    };

    updateProject(project.id, { expenseItems: [...(project.expenseItems || []), newItem] });
    
    if (state.currentUser) {
      const currentBal = state.currentUser.pettyCashBalance || 0;
      updateUser(state.currentUser.id, { pettyCashBalance: currentBal - amount });
    }

    alert("Petty Cash Entry Saved Successfully!");
    setMiscForm({ detail: '', amountPaid: '' });
  };

  const [materialForm, setMaterialForm] = useState({
    itemName: 'Cement (UltraTech 50kg)',
    customItem: '',
    quantity: '',
    unit: 'Bags',
    rate: '',
    vendor: '',
    vehicleNo: '',
    description: '',
    entryType: 'received'
  });

  const handleMaterialSave = () => {
    if (!selectedProjectIdForEntry) {
      alert("Please select a project first.");
      return;
    }
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;

    if (!materialForm.quantity) {
      alert("Quantity is required");
      return;
    }

    if (materialForm.entryType === 'received' && !materialForm.rate) {
      alert("Rate is a required field for received materials");
      return;
    }

    const finalItemName = materialForm.itemName === 'Other' 
        ? materialForm.customItem 
        : materialForm.itemName;

    const rate = materialForm.entryType === 'received' ? Number(materialForm.rate) : 0;
    const amount = Number(materialForm.quantity) * rate;

    const itemNameLabel = materialForm.entryType === 'consumed' 
        ? `[Consumed] ${finalItemName}` 
        : finalItemName;

    const newItem = {
      id: `exp_${Date.now()}`,
      category: 'material' as const,
      date: new Date().toISOString().split('T')[0],
      itemName: `${itemNameLabel} ${materialForm.description ? `(${materialForm.description})` : ''}`.trim(),
      quantity: `${materialForm.quantity} ${materialForm.unit}`,
      rate: rate,
      amount: amount,
      vendor: materialForm.entryType === 'received' ? materialForm.vendor : '',
      vehicleNo: materialForm.entryType === 'received' ? materialForm.vehicleNo : '',
      hasInvoice: false,
      submittedBy: state.currentUser?.name,
      submittedByRole: state.currentUser?.role
    };

    updateProject(project.id, {
      expenseItems: [...(project.expenseItems || []), newItem],
    });

    alert("Material Entry Saved Successfully!");
    
    // Reset form
    setMaterialForm({
      itemName: 'Cement (UltraTech 50kg)',
      customItem: '',
      quantity: '',
      unit: 'Bags',
      rate: '',
      vendor: '',
      vehicleNo: '',
      description: '',
      entryType: 'received'
    });
  };

  const tabs = [
    { id: 'material', label: 'Material', icon: Box },
    { id: 'logistics', label: 'Shifting', icon: Truck },
    { id: 'labor', label: 'Labor', icon: Users },
    { id: 'machinery', label: 'Machines', icon: Settings2 },
    { id: 'misc', label: 'Petty Cash', icon: Receipt },
  ] as const;

  const showProjectSelector = isAdminOrOffice || (state.currentUser?.assignedProjects?.length || 0) > 1;
  const availableProjects = isAdminOrOffice 
    ? state.projects 
    : state.projects.filter(p => state.currentUser?.assignedProjects.includes(p.id));

  // Initialize selected project correctly
  React.useEffect(() => {
    if (!selectedProjectIdForEntry && availableProjects.length > 0) {
      if (!isAdminOrOffice && state.currentUser?.assignedProjects.length === 1) {
        setSelectedProjectIdForEntry(state.currentUser.assignedProjects[0]);
      } else if (state.selectedProjectId) {
         setSelectedProjectIdForEntry(state.selectedProjectId);
      }
    }
  }, [selectedProjectIdForEntry, availableProjects, isAdminOrOffice, state.currentUser, state.selectedProjectId]);

  return (
    <div className="px-4 md:px-8 py-2 md:py-6 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300 pb-8">
      
      {showProjectSelector && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
             <h3 className="text-sm font-bold text-slate-800">Assign Entry to Project</h3>
             {isAdminOrOffice ? (
                <p className="text-xs text-slate-500">As {state.currentRole}, you can log expenses for any active project.</p>
             ) : (
                <p className="text-xs text-slate-500">You are assigned to multiple projects. Select the current project.</p>
             )}
          </div>
          <div className="w-full md:w-64">
             <select 
               value={selectedProjectIdForEntry}
               onChange={(e) => setSelectedProjectIdForEntry(e.target.value)}
               className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm font-bold text-slate-800 outline-none focus:border-amber-500"
             >
               <option value="" disabled>Select Project</option>
               {availableProjects.map(p => (
                 <option key={p.id} value={p.id}>{p.name}</option>
               ))}
             </select>
          </div>
        </div>
      )}

      {/* Lock Notification (Mock) */}
      {!isAdminOrOffice && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-3">
          <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-blue-900">{state.currentRole === 'Site Incharge' ? '5-Day Entry Policy' : '24-Hour Entry Policy'}</h4>
            <p className="text-xs text-blue-700 mt-1">Data entered here is locked for editing after {state.currentRole === 'Site Incharge' ? '5 days' : '24 hours'}. Only Admin or Office Staff can make corrections later.</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-slate-100 p-1 flex overflow-x-auto rounded-xl border border-slate-200 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 md:px-6 py-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap shrink-0",
                isActive ? "bg-white text-slate-900 shadow-sm border border-slate-200/60" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
              )}
            >
              <Icon className={cn("w-4 h-4", isActive ? "text-amber-500" : "")} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab Panels */}
      <div className="bg-white border text-left border-slate-200 rounded-xl shadow-sm overflow-hidden">
        
        {activeTab === 'material' && (
          <div className="p-6 space-y-6">
             <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-800">Material Received / Consumed</h3>
                <p className="text-sm text-slate-500">Log cement bags, bricks, sand, aggregate, sariya etc.</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700 block">Entry Type</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 bg-emerald-50 px-4 py-2 border border-emerald-200 rounded-lg cursor-pointer flex-1 justify-center whitespace-nowrap">
                       <input 
                         type="radio" 
                         name="entry_type" 
                         checked={materialForm.entryType === 'received'}
                         onChange={() => setMaterialForm({...materialForm, entryType: 'received'})}
                         className="accent-emerald-600" 
                       />
                       <span className="text-sm font-medium text-emerald-800">Received (Chalaan)</span>
                    </label>
                    <label className="flex items-center gap-2 bg-orange-50 px-4 py-2 border border-orange-200 rounded-lg cursor-pointer flex-1 justify-center whitespace-nowrap">
                       <input 
                         type="radio" 
                         name="entry_type" 
                         checked={materialForm.entryType === 'consumed'}
                         onChange={() => setMaterialForm({...materialForm, entryType: 'consumed'})}
                         className="accent-orange-600" 
                       />
                       <span className="text-sm font-medium text-orange-800">Consumed (Site View)</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Material Type</label>
                  <select 
                    value={materialForm.itemName}
                    onChange={(e) => setMaterialForm({...materialForm, itemName: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500"
                  >
                    <option>Cement (UltraTech 50kg)</option>
                    <option>Sand</option>
                    <option>Aggregate / Gitti</option>
                    <option>GSB</option>
                    <option>Pauninchi (Aggregate)</option>
                    <option>Bricks</option>
                    <option>TMT Rebar (Sariya)</option>
                    <option value="Other">Other (Custom)</option>
                  </select>
                </div>
                
                {materialForm.itemName === 'Other' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Custom Material Name</label>
                    <input 
                      type="text" 
                      placeholder="Enter material name..." 
                      value={materialForm.customItem}
                      onChange={(e) => setMaterialForm({...materialForm, customItem: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500" 
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Description / Details (Thickness, Grade)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 2 soot, 3 soot, Class A..." 
                    value={materialForm.description}
                    onChange={(e) => setMaterialForm({...materialForm, description: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500" 
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Quantity Measured</label>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      placeholder="Qty" 
                      value={materialForm.quantity}
                      onChange={(e) => setMaterialForm({...materialForm, quantity: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500" 
                    />
                    <select 
                      value={materialForm.unit}
                      onChange={(e) => setMaterialForm({...materialForm, unit: e.target.value})}
                      className="w-32 bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500"
                    >
                      <option>Bags</option>
                      <option>CuFt</option>
                      <option>Cubic M</option>
                      <option>Tons (MT)</option>
                      <option>Kg</option>
                      <option>Numbers</option>
                      <option>Trips/Trolley</option>
                    </select>
                  </div>
                </div>

                {materialForm.entryType === 'received' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Rate / Unit (₹)</label>
                      <input 
                        type="number" 
                        placeholder="Rate..." 
                        value={materialForm.rate}
                        onChange={(e) => setMaterialForm({...materialForm, rate: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500" 
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Vendor / Shop Name</label>
                      <input 
                        type="text" 
                        placeholder="Vendor Name..." 
                        value={materialForm.vendor}
                        onChange={(e) => setMaterialForm({...materialForm, vendor: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500" 
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Vehicle Number</label>
                      <input 
                        type="text" 
                        placeholder="e.g. UP 32 XX 1234..." 
                        value={materialForm.vehicleNo}
                        onChange={(e) => setMaterialForm({...materialForm, vehicleNo: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500 font-mono" 
                      />
                    </div>
                  </>
                )}
             </div>

             {materialForm.entryType === 'received' && (
               <label className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-100 transition-colors mt-6">
                  <div className="bg-white p-3 rounded-full shadow-sm border border-slate-200 mb-3">
                    <Camera className="w-6 h-6 text-slate-500" />
                  </div>
                  <p className="text-sm font-medium text-slate-800">Tap to Scan Bill / Invoice</p>
                  <p className="text-xs text-slate-500 mt-1">Required for received materials</p>
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={() => alert('Photo captured. OCR/Upload would run here.')} />
               </label>
             )}
          </div>
        )}

        {activeTab === 'logistics' && (
          <div className="p-6 space-y-6">
             <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-800">Local Shifting</h3>
                <p className="text-sm text-slate-500">Record tractor/auto trips from drop point to site.</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Vehicle Type</label>
                  <select 
                    value={logisticsForm.vehicleType}
                    onChange={e => setLogisticsForm({...logisticsForm, vehicleType: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500"
                  >
                    <option>Tractor Trolley</option>
                    <option>DCM Mini Truck</option>
                    <option>Loader Auto</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Material Shifted</label>
                  <input 
                    type="text" 
                    value={logisticsForm.materialShifted}
                    onChange={e => setLogisticsForm({...logisticsForm, materialShifted: e.target.value})}
                    placeholder="e.g. Mixed aggregate" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Rate per Trip (Chakkar)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">₹</span>
                    <input 
                      type="number" 
                      min="0"
                      value={logisticsForm.ratePerTrip}
                      onChange={e => setLogisticsForm({...logisticsForm, ratePerTrip: e.target.value})}
                      placeholder="400" 
                      className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-amber-500" 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Total Trips Done</label>
                  <input 
                    type="number" 
                    min="0"
                    value={logisticsForm.totalTrips}
                    onChange={e => setLogisticsForm({...logisticsForm, totalTrips: e.target.value})}
                    placeholder="5" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 outline-none focus:border-amber-500" 
                  />
                </div>
             </div>
             <div className="bg-slate-100 rounded-lg p-4 flex justify-between items-center border border-slate-200">
                <span className="font-semibold text-slate-600">Calculated Booking Amount</span>
                <span className="text-xl font-bold text-slate-900">₹ {(Math.max(0, Number(logisticsForm.ratePerTrip)) * Math.max(0, Number(logisticsForm.totalTrips))).toLocaleString()}</span>
             </div>
          </div>
        )}

        {activeTab === 'labor' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Daily Attendance</h3>
                  <p className="text-sm text-slate-500">Mark Present/Absent and note advances.</p>
                </div>
                <button 
                  onClick={() => setNewLaborModal(true)}
                  className="text-sm font-bold text-amber-600 bg-amber-50 px-4 py-2 rounded-lg border border-amber-200 shrink-0 self-start md:self-auto"
                >+ New Labor</button>
             </div>
             
             {newLaborModal && (
               <div className="p-4 border border-slate-200 bg-white rounded-xl shadow-sm mb-4">
                 <h4 className="font-bold text-sm text-slate-800 mb-3">Add New Labor worker</h4>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                   <input type="text" placeholder="Worker Name" value={newLaborForm.name} onChange={e => setNewLaborForm({...newLaborForm, name: e.target.value})} className="border p-2 rounded text-sm outline-none focus:border-amber-500 max-w-full" />
                   <select value={newLaborForm.type} onChange={e => setNewLaborForm({...newLaborForm, type: e.target.value})} className="border p-2 rounded text-sm outline-none focus:border-amber-500 max-w-full">
                     <option>Mason</option>
                     <option>Helper</option>
                     <option>Carpenter</option>
                     <option>Bar Bender</option>
                     <option>Painter</option>
                     <option>Other</option>
                   </select>
                   <div className="flex gap-2">
                     <input type="number" placeholder="Daily Rate" value={newLaborForm.rate} onChange={e => setNewLaborForm({...newLaborForm, rate: e.target.value})} className="border p-2 rounded text-sm flex-1 outline-none focus:border-amber-500 max-w-full" />
                     <button 
                       onClick={() => {
                         if (!newLaborForm.name || !newLaborForm.rate) return alert('Name and Rate are required');
                         if (!selectedProjectIdForEntry) return alert('Select Project First');
                         const newLabor = { id: `labor-${Date.now()}`, name: newLaborForm.name, type: newLaborForm.type, rate: Number(newLaborForm.rate), status: '', advance: '' };
                         const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
                         if (project) {
                           updateProject(project.id, { labors: [...(project.labors || []), newLabor] });
                         }
                         setNewLaborModal(false);
                         setNewLaborForm({ name: '', type: 'Helper', rate: '400' });
                       }}
                       className="bg-slate-800 text-white px-3 font-bold text-sm rounded shadow-sm whitespace-nowrap"
                     >Save</button>
                     <button onClick={() => setNewLaborModal(false)} className="px-2 text-slate-500 font-bold hover:bg-slate-100 rounded">×</button>
                   </div>
                 </div>
               </div>
             )}
             
             <div className="space-y-3">
               {laborList.length === 0 ? <p className="text-sm text-slate-500 p-4 border border-dashed rounded-xl text-center flex items-center justify-center h-24">No labor added to this site yet. Add a new labor to get started.</p> : null}
               {laborList.map((labor, i) => (
                 <div key={labor.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border border-slate-200 rounded-xl bg-slate-50">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border border-slate-300 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800 truncate">{labor.name} <span className="text-slate-500 font-normal">({labor.type})</span></p>
                        <p className="text-xs text-slate-500 font-medium">₹{labor.rate}/day</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-slate-200 pt-3 md:pt-0 md:pl-4">
                      <div className="flex bg-slate-100 rounded-lg overflow-hidden shrink-0">
                        <button 
                          onClick={() => {
                            const newLabors = [...laborList];
                            newLabors[i].status = newLabors[i].status === 'P' ? '' : 'P';
                            setLaborList(newLabors);
                          }}
                          className={cn("px-3 py-1.5 text-sm font-bold w-12 border border-r-0 border-slate-300 rounded-l-lg transition-colors", 
                            labor.status === 'P' ? "bg-emerald-500 text-white" : "bg-white text-slate-400 hover:bg-emerald-50")}
                        >
                          P
                        </button>
                        <button 
                          onClick={() => {
                            const newLabors = [...laborList];
                            newLabors[i].status = newLabors[i].status === 'A' ? '' : 'A';
                            setLaborList(newLabors);
                          }}
                          className={cn("px-3 py-1.5 text-sm font-bold w-12 border border-slate-300 rounded-r-lg transition-colors", 
                            labor.status === 'A' ? "bg-red-500 text-white" : "bg-white text-slate-400 hover:bg-red-50")}
                        >
                          A
                        </button>
                      </div>
                      
                      <div className="relative">
                        <input 
                          type="number" 
                          min="0"
                          value={labor.advance}
                          onChange={e => {
                             const newLabors = [...laborList];
                             newLabors[i].advance = e.target.value;
                             setLaborList(newLabors);
                          }}
                          placeholder="Advance ₹..." 
                          className="w-28 text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg outline-none focus:border-amber-500" 
                        />
                      </div>
                    </div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* Machinery Tab */}
        {activeTab === 'machinery' && (
           <div className="p-6 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-800">Machinery Details</h3>
                <p className="text-sm text-slate-500">Record runtime and fuel for JCB, Roller, Mixture, and others.</p>
             </div>
             
              <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 space-y-4">
                 <h4 className="font-bold text-slate-800 flex items-center gap-2"><Settings2 className="w-4 h-4"/> Rented Machine</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                     <label className="text-xs font-semibold text-slate-500 block mb-1">Machine Name</label>
                     <select 
                       value={machineryForm.machineName}
                       onChange={e => setMachineryForm({...machineryForm, machineName: e.target.value})}
                       className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none"
                     >
                       <option>JCB</option>
                       <option>Roller</option>
                       <option>Tandem Roller</option>
                       <option>Concrete Mixture</option>
                       <option>Fiori</option>
                       <option>Water Tanker (Pani Machine)</option>
                       <option>Motor / Pump</option>
                       <option>Other</option>
                     </select>
                   </div>
                   {machineryForm.machineName === 'Other' && (
                     <div>
                       <label className="text-xs font-semibold text-slate-500 block mb-1">Custom Machine</label>
                       <input 
                         type="text" 
                         value={machineryForm.customMachine}
                         onChange={e => setMachineryForm({...machineryForm, customMachine: e.target.value})}
                         className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none" 
                       />
                     </div>
                   )}
                   <div>
                     <label className="text-xs font-semibold text-slate-500 block mb-1">Charge Type</label>
                     <select 
                       value={machineryForm.chargeType}
                       onChange={e => setMachineryForm({...machineryForm, chargeType: e.target.value as any})}
                       className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none"
                     >
                       <option value="hourly">Per Hour</option>
                       <option value="daily">Per Day</option>
                     </select>
                   </div>
                   <div>
                     <label className="text-xs font-semibold text-slate-500 block mb-1">Rate ({machineryForm.chargeType === 'hourly' ? '₹/Hr' : '₹/Day'})</label>
                     <input 
                       type="number" 
                       min="0"
                       value={machineryForm.rate}
                       onChange={e => setMachineryForm({...machineryForm, rate: e.target.value})}
                       placeholder="e.g. 800" 
                       className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none" 
                     />
                   </div>
                   <div className="md:col-span-2">
                     <label className="text-xs font-semibold text-slate-500 block mb-1">Work Done ({machineryForm.chargeType === 'hourly' ? 'Hours' : 'Days'})</label>
                     <input 
                       type="number" 
                       min="0"
                       step="0.5"
                       value={machineryForm.workHoursOrDays}
                       onChange={e => setMachineryForm({...machineryForm, workHoursOrDays: e.target.value})}
                       placeholder="e.g. 8" 
                       className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none" 
                     />
                   </div>
                 </div>

                 <div className="bg-white rounded-lg p-3 flex justify-between items-center border border-slate-200 mt-2">
                    <span className="font-bold text-slate-600 text-sm">Amount Booked</span>
                    <span className="text-lg font-bold text-slate-900">₹ {(Math.max(0, Number(machineryForm.rate)) * Math.max(0, Number(machineryForm.workHoursOrDays))).toLocaleString()}</span>
                 </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                 <h4 className="font-bold text-slate-800">Fuel Allocation (Diesel)</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Pump Slip Amount ₹</label>
                    <input 
                      type="number" 
                      min="0"
                      value={machineryForm.fuelSlipAmount}
                      onChange={e => setMachineryForm({...machineryForm, fuelSlipAmount: e.target.value})}
                      placeholder="2500" 
                      className="w-full text-sm border-slate-300 rounded bg-white px-3 py-2 border" 
                    />
                  </div>
                  <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Liters Filled</label>
                      <input 
                        type="number" 
                        min="0"
                        value={machineryForm.litersFilled}
                        onChange={e => setMachineryForm({...machineryForm, litersFilled: e.target.value})}
                        placeholder="28.5L" 
                        className="w-full text-sm border-slate-300 rounded bg-white px-3 py-2 border" 
                      />
                  </div>
                 </div>
              </div>
           </div>
        )}

        {/* Petty Cash */}
        {activeTab === 'misc' && (
           <div className="p-6 space-y-6">
              <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Petty Cash (Running Exp.)</h3>
                  <p className="text-sm text-slate-500">Water tankers, food, firewood, misc.</p>
                </div>
                {state.currentUser?.role !== 'Admin' && (
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-slate-500 font-semibold uppercase tooltip">{state.currentUser?.name} ({state.currentUser?.role}) Balance</p>
                    <p className={cn("text-xl font-bold", (state.currentUser?.pettyCashBalance || 0) < 0 ? "text-red-500" : "text-emerald-600")}>
                      ₹ {(state.currentUser?.pettyCashBalance || 0).toLocaleString()}
                    </p>
                  </div>
                )}
             </div>

             <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Expense Detail (Voice Typing Supported)</label>
                  <div className="relative">
                    <textarea 
                      rows={3} 
                      value={miscForm.detail}
                      onChange={e => setMiscForm({...miscForm, detail: e.target.value})}
                      placeholder="Mistry food and CC road curing tanker..." 
                      className="w-full border-slate-200 border bg-slate-50 rounded-lg p-3 outline-none focus:border-amber-500 resize-none text-sm font-medium" 
                    />
                    <button className="absolute right-3 bottom-3 bg-slate-200 p-2 rounded-full hover:bg-amber-100 hover:text-amber-600 transition-colors">
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Amount Paid ₹</label>
                  <input 
                    type="number" 
                    min="0"
                    value={miscForm.amountPaid}
                    onChange={e => setMiscForm({...miscForm, amountPaid: e.target.value})}
                    placeholder="850" 
                    className="w-full text-lg font-bold border-slate-200 border bg-slate-50 rounded-lg p-3 outline-none focus:border-amber-500" 
                  />
                </div>
             </div>
           </div>
        )}

        {/* Global Action Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-3 rounded-b-xl">
           <button onClick={() => setIsHistoryOpen(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-slate-500 border border-slate-300 hover:bg-slate-200 transition-colors">
             <History className="w-4 h-4" /> View History
           </button>
           <button 
             onClick={() => {
               if (activeTab === 'material') handleMaterialSave();
               else if (activeTab === 'logistics') handleLogisticsSave();
               else if (activeTab === 'labor') handleLaborSave();
               else if (activeTab === 'machinery') handleMachinerySave();
               else if (activeTab === 'misc') handleMiscSave();
             }}
             className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 transition-colors shadow-sm"
           >
             <Save className="w-4 h-4" /> Save {activeTab === 'misc' ? 'Petty Cash' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Entry
           </button>
        </div>
      </div>

      {isHistoryOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 flex flex-col justify-end">
          <div className="bg-white rounded-t-2xl max-h-[85vh] w-full max-w-md mx-auto flex flex-col animate-in slide-in-from-bottom flex-1" style={{ maxWidth: '400px' }}>
            <div className="p-4 border-b flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <h3 className="font-bold text-lg text-slate-800">My Recent Entries</h3>
              <button onClick={() => setIsHistoryOpen(false)} className="text-slate-500 hover:text-slate-800 bg-slate-200 rounded-full w-8 h-8 flex items-center justify-center font-bold">×</button>
            </div>
            <div className="flex-1 overflow-y-auto w-full no-scrollbar">
              {state.projects.find(p => p.id === selectedProjectIdForEntry)?.expenseItems?.filter(e => e.submittedBy === state.currentUser?.name).length ? (
                <div className="divide-y divide-slate-100 p-2">
                  {[...(state.projects.find(p => p.id === selectedProjectIdForEntry)?.expenseItems || [])]
                    .filter(e => e.submittedBy === state.currentUser?.name)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map(item => (
                    <div key={item.id} className="p-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-slate-800 truncate">{item.itemName}</p>
                          <p className="text-xs text-slate-500 capitalize truncate">{item.category} • {item.quantity}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-sm text-amber-600">₹{item.amount}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{new Date(item.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-sm">No recent entries found.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
