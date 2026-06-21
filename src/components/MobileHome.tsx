import React from 'react';
import { useAppContext } from '../store';
import { formatINR } from '../lib/utils';
import { ShieldAlert, CloudOff, FileCheck2, Box, Truck, Users, Settings2, Receipt } from 'lucide-react';

export function MobileHome() {
   const { state, setView, setEntryTab } = useAppContext();
   const availableProjects = state.currentRole === 'Admin' || state.currentRole === 'Office Staff'
    ? state.projects
    : state.projects.filter(p => state.currentUser?.assignedProjects.includes(p.id));

   // Auto-select first project if nothing selected
   React.useEffect(() => {
     if (!state.selectedProjectId && availableProjects.length > 0) {
       setView(state.currentView, availableProjects[0].id);
     }
   }, [state.selectedProjectId, state.currentView, availableProjects, setView]);

   const project = state.projects.find(p => p.id === state.selectedProjectId) || availableProjects[0];
   const isSiteIncharge = state.currentRole === 'Site Incharge';
   const totalExpenses = project ? (project.expenses.material + project.expenses.shifting + project.expenses.labor + project.expenses.machinery + project.expenses.misc) : 0;

   const quickActions = [
     { icon: Users, label: 'Attendance', color: 'bg-blue-50 text-blue-600 border-blue-200' },
     { icon: Box, label: 'Material', color: 'bg-amber-50 text-amber-600 border-amber-200' },
     { icon: Truck, label: 'Shifting', color: 'bg-orange-50 text-orange-600 border-orange-200' },
     { icon: Receipt, label: 'Misc Exp', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' }
   ];

   return (
     <div className="px-5 space-y-6 animate-in fade-in duration-300">
       <div className="bg-slate-800 text-white p-5 rounded-2xl shadow-lg border border-slate-700 relative overflow-hidden">
         <div className="absolute -right-4 -top-4 w-24 h-24 bg-slate-700 rounded-full opacity-50 blur-2xl"></div>
         <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Assigned Site</p>
         
         {availableProjects.length > 1 ? (
           <select 
             value={project?.id || ''} 
             onChange={(e) => setView(state.currentView, e.target.value)}
             className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-lg font-bold text-white outline-none mb-2"
           >
             {availableProjects.map(p => (
               <option key={p.id} value={p.id}>{p.name}</option>
             ))}
           </select>
         ) : (
           <h2 className="text-xl font-bold leading-tight relative mb-2">{project?.name || 'No Project Assigned'}</h2>
         )}
         
         <div className="flex flex-wrap gap-2 mt-2 relative">
           <span className="bg-slate-900/50 text-[11px] font-medium px-2.5 py-1 rounded border border-slate-700/50 text-slate-300">
             Loc: {project?.location?.substring(0, 15) || 'N/A'}...
           </span>
         </div>
       </div>

       <div className="flex items-start gap-4 bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-900 shadow-sm">
         <CloudOff className="w-6 h-6 shrink-0 mt-0.5" />
         <div>
           <p className="text-sm font-bold">Offline Mode Active</p>
           <p className="text-xs opacity-80 mt-1 leading-snug">Data will sync automatically when network returns. 3 entries pending.</p>
         </div>
       </div>

       {isSiteIncharge && project && (
         <div>
           <h3 className="font-bold text-slate-800 mb-3 px-1 text-sm uppercase tracking-wider">Project Expense Bookings</h3>
           <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4">
             <div className="flex justify-between items-end border-b border-slate-100 pb-3">
               <div>
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Booked (Till Date)</p>
                 <p className="text-2xl font-bold text-slate-900 leading-none mt-1">{formatINR(totalExpenses)}</p>
               </div>
               <span className="text-[10px] font-bold px-2 py-1 bg-amber-100 text-amber-700 rounded-lg border border-amber-200">LIVE</span>
             </div>
             
             <div className="grid grid-cols-2 gap-3">
               <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                 <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5"><Box className="w-3 h-3"/> Material</p>
                 <p className="text-sm font-bold text-amber-600 mt-1">{formatINR(project.expenses.material)}</p>
               </div>
               <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                 <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5"><Users className="w-3 h-3"/> Labor</p>
                 <p className="text-sm font-bold text-blue-600 mt-1">{formatINR(project.expenses.labor)}</p>
               </div>
               <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                 <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5"><Settings2 className="w-3 h-3"/> Machinery</p>
                 <p className="text-sm font-bold text-purple-600 mt-1">{formatINR(project.expenses.machinery)}</p>
               </div>
               <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                 <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5"><Truck className="w-3 h-3"/> Shifting</p>
                 <p className="text-sm font-bold text-orange-600 mt-1">{formatINR(project.expenses.shifting)}</p>
               </div>
               <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 col-span-2 flex justify-between items-center">
                 <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5"><Receipt className="w-3 h-3"/> Petty Cash</p>
                 <p className="text-base font-bold text-emerald-600">{formatINR(project.expenses.misc)}</p>
               </div>
             </div>
           </div>
         </div>
       )}

       <div>
         <h3 className="font-bold text-slate-800 mb-3 px-1 text-sm uppercase tracking-wider">Quick Actions</h3>
         <div className="grid grid-cols-4 gap-3">
           {quickActions.map((action, i) => (
             <button 
               key={i} 
               onClick={() => {
                 let tab: 'material'|'logistics'|'labor'|'machinery'|'misc' = 'material';
                 if (action.label === 'Attendance') tab = 'labor';
                 if (action.label === 'Shifting') tab = 'logistics';
                 if (action.label === 'Misc Exp') tab = 'misc';
                  setEntryTab(tab); setView('munshi_entry');
               }}
               className="flex flex-col items-center gap-2 group"
             >
               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-sm ${action.color} group-active:scale-95 transition-transform`}>
                 <action.icon className="w-6 h-6" />
               </div>
               <span className="text-[10px] font-bold text-slate-600 text-center">{action.label}</span>
             </button>
           ))}
         </div>
       </div>

       <div>
         <h3 className="font-bold text-slate-800 mb-3 px-1 text-sm uppercase tracking-wider mt-2">Recent Logs</h3>
         <div className="space-y-3">
            {project?.expenseItems && project.expenseItems.length > 0 ? (
              [...project.expenseItems]
                .filter(e => e.submittedBy === state.currentUser?.name)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 5)
                .map((log, i) => {
                let Icon = FileCheck2;
                if (log.category === 'material') Icon = Box;
                if (log.category === 'logistics') Icon = Truck;
                if (log.category === 'labor') Icon = Users;
                if (log.category === 'machinery') Icon = Settings2;
                if (log.category === 'misc') Icon = Receipt;

                return (
                  <div key={i} className="flex items-center justify-between p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm gap-2">
                    <div className="flex items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-slate-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{log.itemName}</p>
                        <p className="text-xs text-slate-500 font-medium truncate">{log.quantity} {log.amount ? `• ${formatINR(log.amount)}` : ''}</p>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end shrink-0">
                      <span className="text-[10px] font-bold px-2 py-0.5 mb-1 rounded border text-emerald-600 bg-emerald-50 border-emerald-100 whitespace-nowrap">
                        Synced
                      </span>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{new Date(log.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6 text-center text-slate-500 text-sm border border-dashed rounded-xl">No logs found for this project yet.</div>
            )}
         </div>
       </div>
     </div>
   )
}
