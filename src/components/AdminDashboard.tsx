import React, { useState } from 'react';
import { useAppContext } from '../store';
import { formatINR } from '../lib/utils';
import { TrendingUp, TrendingDown, Building, CheckCircle2, Factory, PlusCircle } from 'lucide-react';
import { Project } from '../types';

export function AdminDashboard() {
  const { state, setView } = useAppContext();
  const [filter, setFilter] = useState<'All' | 'Active' | 'Completed' | 'Receipts'>('All');

  // Aggregate calculations
  const totalActiveSites = state.projects.filter(p => p.status === 'Active').length;
  const completedSites = state.projects.filter(p => p.status === 'Completed').length;
  const totalRevenue = state.projects.reduce((sum, p) => sum + p.received, 0);
  
  const calculateTotalExpenses = (p: Project): number => {
    return p.expenses.material + p.expenses.shifting + p.expenses.labor + p.expenses.machinery + p.expenses.misc;
  };
  const totalSpends = state.projects.reduce((sum, p) => sum + calculateTotalExpenses(p), 0);
  
  const companyProfit = totalRevenue - totalSpends;

  const filteredProjects = filter === 'All' || filter === 'Receipts'
    ? state.projects 
    : state.projects.filter(p => p.status === filter);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Company Overview</h1>
        <p className="text-slate-500 mt-1">High-level financial and operational summary across all sites.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button 
          onClick={() => setFilter(filter === 'Active' ? 'All' : 'Active')}
          className={`text-left p-5 rounded-xl border shadow-sm flex flex-col justify-between transition-all ${filter === 'Active' ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-500/20' : 'bg-white border-slate-200 hover:border-amber-300'}`}
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-sm font-medium text-slate-500">Active Sites</span>
            <Building className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-800">{totalActiveSites}</span>
          </div>
        </button>
        <button 
          onClick={() => setFilter(filter === 'Completed' ? 'All' : 'Completed')}
          className={`text-left p-5 rounded-xl border shadow-sm flex flex-col justify-between transition-all ${filter === 'Completed' ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20' : 'bg-white border-slate-200 hover:border-emerald-300'}`}
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-sm font-medium text-slate-500">Completed Projects</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-800">{completedSites}</span>
          </div>
        </button>
        <button 
          onClick={() => setFilter(filter === 'Receipts' ? 'All' : 'Receipts')}
          className={`text-left p-5 rounded-xl border shadow-sm flex flex-col justify-between transition-all ${filter === 'Receipts' ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-500/20' : 'bg-white border-slate-200 hover:border-blue-300'}`}
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-sm font-medium text-slate-500">Gross Receipts (Received)</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-800">{formatINR(totalRevenue)}</span>
          </div>
        </button>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-emerald-100/50 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative z-10 flex items-start justify-between">
            <span className="text-sm font-medium text-emerald-700">Net Profit (Across Portfolio)</span>
          </div>
          <div className="relative z-10 mt-4">
            <span className="text-2xl font-bold text-emerald-600">{formatINR(companyProfit)}</span>
          </div>
        </div>
      </div>

      {/* Project Master List / Receipts View */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">
            {filter === 'Receipts' ? 'Gross Receipts Breakdown' : 'Active Tenders & Working Sites'}
          </h3>
          {filter !== 'Receipts' && (
            <button 
              onClick={() => setView('create_project')}
              className="flex items-center gap-2 text-sm font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" /> New Project
            </button>
          )}
        </div>
        <div className="divide-y divide-slate-100">
          {filter === 'Receipts' ? (
            state.projects.filter(p => p.received > 0).map(project => (
              <div key={project.id} className="p-6 flex flex-col hover:bg-slate-50 transition-colors">
                <div className="flex items-center">
                  <div className="flex bg-slate-100 w-12 h-12 rounded-lg items-center justify-center border border-slate-200 shrink-0">
                    <TrendingUp className="w-6 h-6 text-blue-500" />
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="flex items-center gap-3">
                      <h4 
                        onClick={() => setView('project', project.id)}
                        className="font-semibold text-slate-900 cursor-pointer hover:text-blue-600 transition-colors"
                      >
                        {project.name}
                      </h4>
                    </div>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                      <span className="font-medium text-slate-700">Dept:</span> {project.department} &bull; 
                      <span className="font-medium text-slate-700">Scheme:</span> {project.scheme}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-emerald-600">Total: {formatINR(project.received)}</p>
                    <p className="text-xs text-slate-500 mt-1 bg-slate-200/50 inline-block px-2 py-0.5 rounded">Payments Received</p>
                  </div>
                  <div className="ml-6 flex items-center h-full">
                    <button 
                      onClick={() => setView('project', project.id)}
                      className="text-sm font-medium text-slate-600 hover:text-blue-600 px-4 py-2 border border-slate-200 rounded-lg bg-white hover:border-blue-200 transition-all shadow-sm"
                    >
                      View Project
                    </button>
                  </div>
                </div>

                {project.receiptsHistory && project.receiptsHistory.length > 0 && (
                  <div className="mt-4 ml-16 border-l-2 border-slate-100 pl-4 space-y-2">
                    {project.receiptsHistory.map(receipt => (
                      <div key={receipt.id} className="flex items-center justify-between py-1.5 border-b border-dashed border-slate-200 last:border-0">
                        <div>
                          <p className="text-sm font-semibold text-emerald-600">+{formatINR(receipt.amount)}</p>
                          {receipt.note && <p className="text-xs text-slate-500">{receipt.note}</p>}
                        </div>
                        <div className="text-xs text-slate-400 font-medium whitespace-nowrap">
                          {new Date(receipt.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            filteredProjects.map(project => {
              const exp = calculateTotalExpenses(project);
              const statusColor = project.status === 'Active' ? 'text-amber-600 bg-amber-50 rounded-full px-2.5 py-0.5 text-xs font-medium border border-amber-200' : 'text-emerald-600 bg-emerald-50 rounded-full px-2.5 py-0.5 text-xs font-medium border border-emerald-200';
              return (
                <div key={project.id} className="p-6 flex items-center hover:bg-slate-50 transition-colors">
                  <div className="flex bg-slate-100 w-12 h-12 rounded-lg items-center justify-center border border-slate-200 shrink-0">
                    <Factory className="w-6 h-6 text-slate-500" />
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="flex items-center gap-3">
                      <h4 
                        onClick={() => setView('project', project.id)}
                        className="font-semibold text-slate-900 cursor-pointer hover:text-amber-600 transition-colors"
                      >
                        {project.name}
                      </h4>
                      <span className={statusColor}>{project.status}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                      <span>Incharge: {project.incharge || 'Pending'}</span>
                      <span>&bull;</span>
                      <span>BOQ: {formatINR(project.woValue)}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-900">Spends: {formatINR(exp)}</p>
                    <p className="text-sm text-slate-500 mt-1">Received: {formatINR(project.received)}</p>
                  </div>
                  <div className="ml-6">
                    <button 
                      onClick={() => setView('project', project.id)}
                      className="text-sm font-medium text-slate-600 hover:text-amber-600 px-4 py-2 border border-slate-200 rounded-lg bg-white hover:border-amber-200 transition-all shadow-sm"
                    >
                      View Drilldown
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  );
}
