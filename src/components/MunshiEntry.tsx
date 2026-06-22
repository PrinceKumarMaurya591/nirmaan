import React, { useState } from 'react';
import { Box, Truck, Users, Settings2, Receipt, Mic, Camera, FileCheck2, Save, History, Clock } from 'lucide-react';
import { cn, resizeImage } from '../lib/utils';
import { useAppContext } from '../store';

type Tab = 'material' | 'logistics' | 'labor' | 'machinery' | 'misc';

const dict: Record<string, {en: string, hi: string}> = {
  material: { en: 'Material', hi: 'सामग्री (Material)' },
  logistics: { en: 'Shifting', hi: 'शिफ्टिंग / भाड़ा (Shifting)' },
  labor: { en: 'Labour', hi: 'मज़दूर (Labour)' },
  machinery: { en: 'Machinery', hi: 'मशीनरी (Machinery)' },
  misc: { en: 'Petty Cash', hi: 'नकद खर्च (Petty Cash)' },
};

export function MunshiEntry() {
  const { state, setView, updateProject, updateUser, addNotification } = useAppContext();
  const isAdminOrOffice = state.currentRole === 'Admin' || state.currentRole === 'Office Staff';
  const [activeTab, setActiveTab] = useState<Tab>(state.entryTab || 'material');
  const [selectedProjectIdForEntry, setSelectedProjectIdForEntry] = useState(state.selectedProjectId || '');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const t = (key: string) => {
    return dict[key] ? dict[key][state.language === 'hi' ? 'hi' : 'en'] : key;
  };

  React.useEffect(() => {
    if (state.entryTab) {
      setActiveTab(state.entryTab);
    }
  }, [state.entryTab]);

  const [logisticsForm, setLogisticsForm] = useState({
    vehicleType: 'Tractor Trolley',
    materialShifted: '',
    ratePerTrip: '',
    totalTrips: '',
    paidBy: 'unpaid'
  });

  const [laborList, setLaborList] = useState<import('../types').LaborEntry[]>([]);
  const [newLaborModal, setNewLaborModal] = useState(false);
  const [newLaborForm, setNewLaborForm] = useState({ 
    name: '', type: 'Mistri', customType: '', rate: '', 
    phone: '', address: '', photo: '' 
  });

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
    workMinutes: '',
    rate: '',
    fuelSlipAmount: '',
    litersFilled: '',
    fuelPhoto: '',
    paidBy: 'unpaid'
  });

  const [miscForm, setMiscForm] = useState({
    detail: '',
    amountPaid: '',
    photo: '',
    paidBy: 'petty_cash' // usually petty cash
  });

  const handleLogisticsSave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;
    
    if (!logisticsForm.ratePerTrip || !logisticsForm.totalTrips) {
      return alert("Rate and Total Trips are required");
    }

    const amount = Number(logisticsForm.ratePerTrip) * Number(logisticsForm.totalTrips);
    
    const newItem: import('../types').ExpenseEntry = {
      id: `exp_${Date.now()}`,
      category: 'shifting',
      date: new Date().toISOString().split('T')[0],
      itemName: `${logisticsForm.vehicleType} - ${logisticsForm.materialShifted || 'Shifting'}`,
      quantity: `${logisticsForm.totalTrips} Trips`,
      rate: Number(logisticsForm.ratePerTrip),
      amount: amount,
      vendor: '',
      vehicleNo: '',
      hasInvoice: false,
      submittedBy: state.currentUser?.name,
      submittedByRole: state.currentUser?.role,
      submittedById: state.currentUser?.id,
      paidBy: logisticsForm.paidBy as any,
      status: 'Pending Approval'
    };

    updateProject(project.id, { expenseItems: [...(project.expenseItems || []), newItem] });
    addNotification(`Shifting entry added by ${state.currentUser?.name} in project ${project.name}`);
    alert("Shifting Entry Saved Successfully!");
    setLogisticsForm({ vehicleType: 'Tractor Trolley', materialShifted: '', ratePerTrip: '', totalTrips: '', paidBy: 'unpaid' });
  };

  const handleLaborSave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;

    if (laborList.every(l => !l.status && !l.advance)) return alert("Please mark attendance for at least one worker");

    const newItems: any[] = [];
    
    laborList.forEach(l => {
      if (l.status === 'P') {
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
      }
      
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

    const updatedLabors = project.labors?.map(orig => {
      const formLabor = laborList.find(lb => lb.id === orig.id);
      if (formLabor && (formLabor.status || formLabor.advance)) {
         return {
           ...orig,
           attendance: [
             ...(orig.attendance || []), 
             {
               date: new Date().toISOString().split('T')[0],
               status: formLabor.status || '',
               advance: Number(formLabor.advance) || 0
             }
           ]
         };
      }
      return orig;
    }) || [];
    
    updateProject(project.id, { 
      expenseItems: [...(project.expenseItems || []), ...newItems],
      labors: updatedLabors 
    });
    addNotification(`Labor attendance marked by ${state.currentUser?.name} in project ${project.name}`);
    alert("Labor Entry Saved Successfully!");
    
    // Reset statuses
    setLaborList(laborList.map(l => ({ ...l, status: '', advance: '' })));
  };

  const handleMachinerySave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;

    if (!machineryForm.rate) return alert("Rate is required");
    if (!machineryForm.workHoursOrDays && !machineryForm.workMinutes) return alert("Work duration is required");

    const totalHours = machineryForm.chargeType === 'hourly' 
          ? Number(machineryForm.workHoursOrDays || 0) + (Number(machineryForm.workMinutes || 0) / 60)
          : Number(machineryForm.workHoursOrDays || 0);

    const amount = Number(machineryForm.rate) * totalHours;
    const finalMachineName = machineryForm.machineName === 'Other' ? machineryForm.customMachine : machineryForm.machineName;
    
    let qtyStr = '';
    if (machineryForm.chargeType === 'hourly') {
      qtyStr = `${machineryForm.workHoursOrDays || 0} Hrs`;
      if (machineryForm.workMinutes) qtyStr += ` ${machineryForm.workMinutes} Mins`;
    } else {
      qtyStr = `${machineryForm.workHoursOrDays} Days`;
    }

    let fuelStr = '';
    if (machineryForm.fuelSlipAmount || machineryForm.litersFilled) {
      fuelStr = ` [Fuel: ₹${machineryForm.fuelSlipAmount || 0} (${machineryForm.litersFilled || 0}L)]`;
    }

    const newItem: import('../types').ExpenseEntry = {
      id: `exp_${Date.now()}`,
      category: 'machinery',
      date: new Date().toISOString().split('T')[0],
      itemName: `Machinery: ${finalMachineName}${fuelStr}`,
      quantity: qtyStr,
      rate: Number(machineryForm.rate),
      amount: amount,
      vendor: '',
      vehicleNo: '',
      hasInvoice: !!machineryForm.fuelPhoto,
      photo: machineryForm.fuelPhoto || '',
      submittedBy: state.currentUser?.name,
      submittedByRole: state.currentUser?.role,
      submittedById: state.currentUser?.id,
      paidBy: machineryForm.paidBy as any,
      status: 'Pending Approval'
    };

    updateProject(project.id, { expenseItems: [...(project.expenseItems || []), newItem] });
    addNotification(`Machinery entry added by ${state.currentUser?.name} in project ${project.name}`);
    alert("Machinery Entry Saved Successfully!");
    
    setMachineryForm({ ...machineryForm, startMeter: '', endMeter: '', workHoursOrDays: '', workMinutes: '', rate: '', fuelSlipAmount: '', litersFilled: '', fuelPhoto: '', paidBy: 'unpaid' });
  };

  const handleMiscSave = () => {
    if (!selectedProjectIdForEntry) return alert("Select a project first");
    const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
    if (!project) return;

    if (!miscForm.amountPaid || !miscForm.detail) return alert("Detail and Amount are required");

    const amount = Number(miscForm.amountPaid);
    const isAutoApproved = state.currentRole === 'Admin' || state.currentRole === 'Office Staff';
    const newItem: import('../types').ExpenseEntry = {
      id: `exp_${Date.now()}`,
      category: 'misc',
      date: new Date().toISOString().split('T')[0],
      itemName: `Petty Cash: ${miscForm.detail}`,
      quantity: `1`,
      rate: amount,
      amount: amount,
      vendor: '',
      vehicleNo: '',
      hasInvoice: !!miscForm.photo,
      photo: miscForm.photo || '',
      submittedBy: state.currentUser?.name,
      submittedById: state.currentUser?.id,
      submittedByRole: state.currentUser?.role,
      status: (isAutoApproved ? 'Approved' : 'Pending Approval') as any,
      paidBy: miscForm.paidBy as any
    };

    updateProject(project.id, { expenseItems: [...(project.expenseItems || []), newItem] });
    
    if (isAutoApproved && state.currentUser && miscForm.paidBy === 'petty_cash') {
      const currentBal = state.currentUser.pettyCashBalance || 0;
      updateUser(state.currentUser.id, { pettyCashBalance: currentBal - amount });
    }

    if (isAutoApproved) {
      addNotification(`Petty Cash spent by ${state.currentUser?.name} in project ${project.name}`);
      alert("Petty Cash Entry Saved Successfully!");
    } else {
      addNotification(`Pending Petty Cash approval requested by ${state.currentUser?.name} in project ${project.name}`);
      alert("Petty Cash Entry Submitted for Approval!");
    }
    
    setMiscForm({ detail: '', amountPaid: '', photo: '', paidBy: 'petty_cash' });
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
    entryType: 'received',
    paidBy: 'unpaid'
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

    const newItem: import('../types').ExpenseEntry = {
      id: `exp_${Date.now()}`,
      category: 'material',
      date: new Date().toISOString().split('T')[0],
      itemName: `${itemNameLabel} ${materialForm.description ? `(${materialForm.description})` : ''}`.trim(),
      quantity: `${materialForm.quantity} ${materialForm.unit}`,
      rate: rate,
      amount: amount,
      vendor: materialForm.entryType === 'received' ? materialForm.vendor : '',
      vehicleNo: materialForm.entryType === 'received' ? materialForm.vehicleNo : '',
      hasInvoice: false,
      submittedBy: state.currentUser?.name,
      submittedByRole: state.currentUser?.role,
      submittedById: state.currentUser?.id,
      paidBy: materialForm.paidBy as any,
      status: 'Pending Approval'
    };

    updateProject(project.id, {
      expenseItems: [...(project.expenseItems || []), newItem],
    });

    addNotification(`Material entry added by ${state.currentUser?.name} in project ${project.name}`);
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
    { id: 'material', label: t('material'), icon: Box },
    { id: 'logistics', label: t('logistics'), icon: Truck },
    { id: 'labor', label: t('labor'), icon: Users },
    { id: 'machinery', label: t('machinery'), icon: Settings2 },
    { id: 'misc', label: t('misc'), icon: Receipt },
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
                 <div className="flex justify-between items-center mb-4">
                   <h4 className="font-bold text-sm text-slate-800">Add New Labor worker</h4>
                   <button onClick={() => setNewLaborModal(false)} className="text-slate-500 hover:bg-slate-100 rounded-full w-8 h-8 flex items-center justify-center font-bold text-xl">&times;</button>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="col-span-1 md:col-span-2 flex justify-center mb-2">
                      <label className="w-24 h-24 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer flex-col gap-1 relative overflow-hidden">
                        {newLaborForm.photo ? (
                          <img src={newLaborForm.photo} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <>
                            <Camera className="w-6 h-6 text-slate-400" />
                            <span className="text-[10px] text-slate-500 font-medium tracking-tight">Add Photo</span>
                          </>
                        )}
                        <input type="file" accept="image/*" capture="environment" className="hidden" onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if(file) {
                            const base64 = await resizeImage(file);
                            setNewLaborForm({...newLaborForm, photo: base64});
                          }
                        }} />
                      </label>
                   </div>

                   <div>
                     <label className="text-xs font-semibold text-slate-500 mb-1 block">Worker Name *</label>
                     <input type="text" placeholder="Worker Name" value={newLaborForm.name} onChange={e => setNewLaborForm({...newLaborForm, name: e.target.value})} className="border border-slate-300 p-2.5 rounded-lg text-sm outline-none focus:border-amber-500 w-full" />
                   </div>
                   <div>
                     <label className="text-xs font-semibold text-slate-500 mb-1 block">Mobile Number</label>
                     <input type="tel" placeholder="Mobile Number" value={newLaborForm.phone} onChange={e => setNewLaborForm({...newLaborForm, phone: e.target.value})} className="border border-slate-300 p-2.5 rounded-lg text-sm outline-none focus:border-amber-500 w-full" />
                   </div>
                   
                   <div>
                     <label className="text-xs font-semibold text-slate-500 mb-1 block">Role / Category *</label>
                     <select value={newLaborForm.type} onChange={e => setNewLaborForm({...newLaborForm, type: e.target.value})} className="border border-slate-300 p-2.5 rounded-lg text-sm outline-none focus:border-amber-500 w-full bg-white">
                       <option>Mistri</option>
                       <option>Helper</option>
                       <option>Plumber</option>
                       <option>Painter</option>
                       <option>Electrician</option>
                       <option>Other</option>
                     </select>
                   </div>

                   {newLaborForm.type === 'Other' ? (
                     <div>
                       <label className="text-xs font-semibold text-slate-500 mb-1 block">Specify Role *</label>
                       <input type="text" placeholder="Specify Role" value={newLaborForm.customType} onChange={e => setNewLaborForm({...newLaborForm, customType: e.target.value})} className="border border-slate-300 p-2.5 rounded-lg text-sm outline-none focus:border-amber-500 w-full" />
                     </div>
                   ) : (
                     <div>
                       <label className="text-xs font-semibold text-slate-500 mb-1 block">Daily Rate (₹) *</label>
                       <input type="number" placeholder="Daily Rate" value={newLaborForm.rate} onChange={e => setNewLaborForm({...newLaborForm, rate: e.target.value})} className="border border-slate-300 p-2.5 rounded-lg text-sm outline-none focus:border-amber-500 w-full" />
                     </div>
                   )}

                   {newLaborForm.type === 'Other' && (
                     <div>
                       <label className="text-xs font-semibold text-slate-500 mb-1 block">Daily Rate (₹) *</label>
                       <input type="number" placeholder="Daily Rate" value={newLaborForm.rate} onChange={e => setNewLaborForm({...newLaborForm, rate: e.target.value})} className="border border-slate-300 p-2.5 rounded-lg text-sm outline-none focus:border-amber-500 w-full" />
                     </div>
                   )}
                   
                   <div className="md:col-span-2">
                      <label className="text-xs font-semibold text-slate-500 mb-1 block">Address / Village (Optional)</label>
                      <input type="text" placeholder="Address" value={newLaborForm.address} onChange={e => setNewLaborForm({...newLaborForm, address: e.target.value})} className="border border-slate-300 p-2.5 rounded-lg text-sm outline-none focus:border-amber-500 w-full" />
                   </div>
                   
                   <div className="md:col-span-2 mt-2">
                     <button 
                       onClick={() => {
                         if (!newLaborForm.name || !newLaborForm.rate) return alert('Name and Rate are required');
                         if (newLaborForm.type === 'Other' && !newLaborForm.customType) return alert('Please specify custom role');
                         if (!selectedProjectIdForEntry) return alert('Select Project First');
                         const newLabor = { 
                           id: `labor-${Date.now()}`, 
                           name: newLaborForm.name, 
                           type: newLaborForm.type, 
                           customType: newLaborForm.customType,
                           rate: Number(newLaborForm.rate), 
                           phone: newLaborForm.phone,
                           address: newLaborForm.address,
                           photo: newLaborForm.photo,
                           attendance: [],
                           status: '', 
                           advance: '' 
                         };
                         const project = state.projects.find(p => p.id === selectedProjectIdForEntry);
                         if (project) {
                           updateProject(project.id, { labors: [...(project.labors || []), newLabor] });
                         }
                         setNewLaborModal(false);
                         setNewLaborForm({ name: '', type: 'Mistri', customType: '', rate: '', phone: '', address: '', photo: '' });
                       }}
                       className="w-full bg-slate-900 text-white p-3 font-bold text-sm rounded-lg shadow-sm hover:bg-slate-800 transition-colors"
                     >Save New Labor</button>
                   </div>
                 </div>
               </div>
             )}
             
             <div className="space-y-4">
               {laborList.length === 0 ? <p className="text-sm text-slate-500 p-4 border border-dashed rounded-xl text-center flex items-center justify-center h-24">No labor added to this site yet. Add a new labor to get started.</p> : null}
               {laborList.map((labor, i) => {
                 const isExpanded = isHistoryOpen && newLaborModal === false && selectedProjectIdForEntry === labor.id; // Optional state for expansion
                 const totalPresent = labor.attendance?.filter(a => a.status === 'P').length || 0;
                 const totalAbsent = labor.attendance?.filter(a => a.status === 'A').length || 0;
                 const presentText = `${totalPresent} P`;
                 const absentText = `${totalAbsent} A`;
                 
                 return (
                 <div key={labor.id} className="flex flex-col border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
                   {/* Main row */}
                   <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                     <div className="flex items-center gap-3 flex-1 min-w-0">
                       <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center shrink-0 shadow-inner">
                         {labor.photo ? (
                           <img src={labor.photo} alt={labor.name} className="w-full h-full object-cover" />
                         ) : (
                           <Users className="w-6 h-6 text-slate-400" />
                         )}
                       </div>
                       <div className="flex-1 min-w-0">
                         <div className="flex items-center justify-between mb-0.5">
                           <p className="font-bold text-slate-800 truncate text-sm md:text-base">{labor.name}</p>
                           <p className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{labor.type === 'Other' ? labor.customType : labor.type}</p>
                         </div>
                         <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                           <span className="font-medium text-amber-600 border border-amber-200 bg-amber-50 px-1.5 py-0.5 rounded shadow-sm">₹{labor.rate}/day</span>
                           {labor.phone && <span className="font-medium truncate">{labor.phone}</span>}
                         </div>
                       </div>
                     </div>
                     
                     <div className="flex flex-wrap md:flex-nowrap items-center gap-3 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-4">
                       <div className="flex bg-slate-100 rounded-lg overflow-hidden shrink-0 shadow-sm border border-slate-200 h-10 w-full md:w-auto">
                         <button 
                           onClick={() => {
                             const newLabors = [...laborList];
                             newLabors[i].status = newLabors[i].status === 'P' ? '' : 'P';
                             setLaborList(newLabors);
                           }}
                           className={cn("flex-1 md:w-16 text-sm font-bold border-r border-slate-200 transition-colors flex items-center justify-center gap-1", 
                             labor.status === 'P' ? "bg-emerald-500 text-white" : "bg-white text-slate-500 hover:bg-emerald-50 hover:text-emerald-700")}
                         >
                           {labor.status === 'P' && <FileCheck2 className="w-4 h-4 hidden md:block" />}
                           P
                         </button>
                         <button 
                           onClick={() => {
                             const newLabors = [...laborList];
                             newLabors[i].status = newLabors[i].status === 'A' ? '' : 'A';
                             setLaborList(newLabors);
                           }}
                           className={cn("flex-1 md:w-16 text-sm font-bold transition-colors flex items-center justify-center", 
                             labor.status === 'A' ? "bg-red-500 text-white" : "bg-white text-slate-500 hover:bg-red-50 hover:text-red-700")}
                         >
                           A
                         </button>
                       </div>
                       
                       <input 
                         type="number" 
                         placeholder="Advance ₹..." 
                         className="border border-slate-200 p-2 text-sm w-full md:w-28 h-10 outline-none focus:border-amber-500 bg-white rounded-lg transition-colors font-medium text-slate-900"
                         value={labor.advance}
                         onChange={e => {
                           const newLabors = [...laborList];
                           newLabors[i].advance = e.target.value;
                           setLaborList(newLabors);
                         }}
                       />
                     </div>
                   </div>

                   {/* Quick History Bar */}
                   <div className="bg-slate-50 px-4 py-2 border-t border-slate-100 flex justify-between items-center text-xs">
                     <p className="font-semibold text-slate-600 flex items-center gap-1"><History className="w-3.5 h-3.5" /> History:</p>
                     <p className="text-slate-500 font-medium"><span className="text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">{presentText}</span> <span className="text-red-600 bg-red-50 px-1.5 py-0.5 rounded ml-1">{absentText}</span></p>
                   </div>
                 </div>
               )})}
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
                   {machineryForm.chargeType === 'hourly' ? (
                     <div className="md:col-span-2 grid grid-cols-2 gap-2">
                       <div>
                         <label className="text-xs font-semibold text-slate-500 block mb-1">Hours</label>
                         <input 
                           type="number" 
                           min="0"
                           value={machineryForm.workHoursOrDays}
                           onChange={e => setMachineryForm({...machineryForm, workHoursOrDays: e.target.value})}
                           placeholder="e.g. 8" 
                           className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none" 
                         />
                       </div>
                       <div>
                         <label className="text-xs font-semibold text-slate-500 block mb-1">Minutes</label>
                         <input 
                           type="number" 
                           min="0"
                           max="59"
                           value={machineryForm.workMinutes}
                           onChange={e => setMachineryForm({...machineryForm, workMinutes: e.target.value})}
                           placeholder="e.g. 22" 
                           className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none" 
                         />
                       </div>
                     </div>
                   ) : (
                     <div className="md:col-span-2">
                       <label className="text-xs font-semibold text-slate-500 block mb-1">Work Done (Days)</label>
                       <input 
                         type="number" 
                         min="0"
                         step="0.5"
                         value={machineryForm.workHoursOrDays}
                         onChange={e => setMachineryForm({...machineryForm, workHoursOrDays: e.target.value})}
                         placeholder="e.g. 1" 
                         className="w-full text-sm font-medium px-3 py-2 border border-slate-300 rounded bg-white outline-none" 
                       />
                     </div>
                   )}
                 </div>

                 <div className="bg-white rounded-lg p-3 flex justify-between items-center border border-slate-200 mt-2">
                    <span className="font-bold text-slate-600 text-sm">Amount Booked</span>
                    <span className="text-lg font-bold text-slate-900">₹ {((Number(machineryForm.rate) || 0) * (machineryForm.chargeType === 'hourly' ? ((Number(machineryForm.workHoursOrDays) || 0) + (Number(machineryForm.workMinutes) || 0) / 60) : (Number(machineryForm.workHoursOrDays) || 0))).toLocaleString(undefined, {maximumFractionDigits: 2})}</span>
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
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-semibold text-slate-500 block">Meter or Slip Photo Proof</label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const base64 = await resizeImage(file);
                          setMachineryForm({...machineryForm, fuelPhoto: base64});
                        }
                      }}
                      className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
                    />
                    {machineryForm.fuelPhoto && <img src={machineryForm.fuelPhoto} alt="Fuel proof" className="h-20 w-20 object-cover rounded mt-2 border border-slate-200" />}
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

         {/* Payment Status Selector for Applicable Tabs */}
         {['material', 'logistics', 'machinery', 'misc'].includes(activeTab) && (
            <div className="px-6 pb-6">
              <label className="text-sm font-medium text-slate-700 block mb-3">
                {state.language === 'hi' ? 'भुगतान स्थिति (Payment Status)' : 'Payment Status (Who paid for this?)'}
              </label>
              <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                  <button 
                    onClick={() => {
                      if (activeTab === 'material') setMaterialForm({...materialForm, paidBy: 'petty_cash'});
                      if (activeTab === 'logistics') setLogisticsForm({...logisticsForm, paidBy: 'petty_cash'});
                      if (activeTab === 'machinery') setMachineryForm({...machineryForm, paidBy: 'petty_cash'});
                      if (activeTab === 'misc') setMiscForm({...miscForm, paidBy: 'petty_cash'});
                    }}
                    className={cn("flex-1 py-2 text-sm font-bold rounded-md transition-all shadow-sm", 
                      (activeTab === 'material' ? materialForm.paidBy : 
                       activeTab === 'logistics' ? logisticsForm.paidBy : 
                       activeTab === 'machinery' ? machineryForm.paidBy : 
                       miscForm.paidBy) === 'petty_cash' 
                       ? "bg-white text-emerald-700 border border-emerald-200" 
                       : "text-slate-500 hover:text-slate-700")}
                  >
                    {state.language === 'hi' ? 'मैंने दिया (Petty Cash)' : 'Paid by Me (Petty Cash)'}
                  </button>
                  <button 
                    onClick={() => {
                      if (activeTab === 'material') setMaterialForm({...materialForm, paidBy: 'unpaid'});
                      if (activeTab === 'logistics') setLogisticsForm({...logisticsForm, paidBy: 'unpaid'});
                      if (activeTab === 'machinery') setMachineryForm({...machineryForm, paidBy: 'unpaid'});
                      if (activeTab === 'misc') setMiscForm({...miscForm, paidBy: 'unpaid'});
                    }}
                    className={cn("flex-1 py-2 text-sm font-bold rounded-md transition-all shadow-sm", 
                      (activeTab === 'material' ? materialForm.paidBy : 
                       activeTab === 'logistics' ? logisticsForm.paidBy : 
                       activeTab === 'machinery' ? machineryForm.paidBy : 
                       miscForm.paidBy) === 'unpaid' 
                       ? "bg-white text-rose-700 border border-rose-200" 
                       : "text-slate-500 hover:text-slate-700")}
                  >
                    {state.language === 'hi' ? 'बकाया (Office Payout)' : 'Unpaid (Office to Pay)'}
                  </button>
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
