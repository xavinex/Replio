import { 
  Plus, 
  ArrowRight, 
  Mail, 
  Building2, 
  DollarSign, 
  CheckCircle2, 
  MessageSquare,
  Bot,
  User,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Lead, PipelineStage } from '../types';

interface CrmPipelineViewProps {
  leads: Lead[];
  onSelectLead: (leadId: string) => void;
  onSelectTab: (tab: 'inbox') => void;
  onUpdateLeadStage: (leadId: string, newStage: PipelineStage) => void;
  onAddNewLead: (lead: Omit<Lead, 'id' | 'messages'>) => void;
}

export default function CrmPipelineView({ 
  leads, 
  onSelectLead, 
  onSelectTab, 
  onUpdateLeadStage,
  onAddNewLead
}: CrmPipelineViewProps) {
  
  const columns: { id: PipelineStage; label: string; color: string; border: string; bg: string }[] = [
    { id: 'new', label: 'New Lead', color: 'text-indigo-600', border: 'border-indigo-200', bg: 'bg-indigo-50' },
    { id: 'contacted', label: 'Contacted', color: 'text-blue-600', border: 'border-blue-200', bg: 'bg-blue-50' },
    { id: 'qualified', label: 'Qualified', color: 'text-purple-600', border: 'border-purple-200', bg: 'bg-purple-50' },
    { id: 'meeting', label: 'Meeting Booked', color: 'text-pink-600', border: 'border-pink-200', bg: 'bg-pink-50' },
    { id: 'won', label: 'Closed Won', color: 'text-emerald-600', border: 'border-emerald-200', bg: 'bg-emerald-50' },
  ];

  // Helper to calculate total value of leads in a column
  const getColValue = (stage: PipelineStage) => {
    return leads
      .filter(l => l.stage === stage)
      .reduce((sum, l) => sum + l.value, 0);
  };

  const handleOpenChat = (leadId: string) => {
    onSelectLead(leadId);
    onSelectTab('inbox');
  };

  return (
    <div className="space-y-6">
      {/* CRM Header with KPI stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-semibold text-2xl text-slate-800 tracking-tight">
            Sales Lead CRM Pipeline
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Qualify leads instantly, check lead score criteria, and monitor automated SDR conversions.
          </p>
        </div>
        
        {/* Quick Summary Badge */}
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          <DollarSign className="w-4 h-4 text-emerald-600" />
          <div className="text-xs">
            <span className="text-slate-450 block font-medium">Active Pipeline Value</span>
            <span className="text-sm font-bold text-slate-800 font-mono">
              ${leads.reduce((sum, l) => sum + l.value, 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start overflow-x-auto pb-4">
        {columns.map((col) => {
          const colLeads = leads.filter(l => l.stage === col.id);
          const colValue = getColValue(col.id);

          return (
            <div 
              key={col.id} 
              className="bg-slate-100/60 border border-slate-200 rounded-2xl flex flex-col min-h-[580px] w-full shadow-sm"
            >
              {/* Column Header */}
              <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white rounded-t-2xl">
                <div>
                  <h3 className={`font-display font-bold text-sm ${col.color} flex items-center gap-2`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${col.bg.replace('bg-', 'bg-').split(' ')[0] || 'bg-indigo-600'}`}></span>
                    {col.label}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono font-medium block mt-1">
                    ${colValue.toLocaleString()} · {colLeads.length} Lead{colLeads.length !== 1 ? 's' : ''}
                  </span>
                </div>
                
                <span className="bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-md font-mono">
                  {colLeads.length}
                </span>
              </div>

              {/* Column Cards */}
              <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[520px]">
                {colLeads.length === 0 ? (
                  <div className="h-28 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-center p-4 bg-white/40">
                    <span className="text-[10px] text-slate-400 block">No leads in stage</span>
                  </div>
                ) : (
                  colLeads.map((lead) => {
                    // Determine lead score status color
                    const scoreColor = 
                      lead.leadScore >= 85 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      lead.leadScore >= 70 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-rose-50 text-rose-700 border-rose-200';

                    return (
                      <div 
                        key={lead.id}
                        id={`crm-card-${lead.id}`}
                        className="bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-slate-300 rounded-xl p-4 transition-all duration-200 group relative shadow-sm"
                      >
                        {/* Autopilot Badge top right */}
                        <div className="absolute top-3 right-3 flex items-center gap-1.5">
                          {lead.autoPilot ? (
                            <span className="flex h-1.5 w-1.5 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-450 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-600"></span>
                            </span>
                          ) : null}
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                            lead.autoPilot 
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-150' 
                              : 'bg-slate-150 text-slate-500 border border-slate-200'
                          }`}>
                            {lead.autoPilot ? 'Autopilot' : 'Copilot'}
                          </span>
                        </div>

                        {/* Company & Name */}
                        <div className="space-y-1 pr-14">
                          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block font-mono">
                            {lead.company}
                          </span>
                          <span className="text-xs font-bold text-slate-800 block truncate group-hover:text-indigo-600 transition-colors">
                            {lead.name}
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {lead.role}
                          </span>
                        </div>

                        {/* Score & Potential Value */}
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${scoreColor}`}>
                              Score {lead.leadScore}
                            </span>
                          </div>
                          
                          <span className="text-[11px] font-bold text-slate-800 font-mono">
                            ${lead.value.toLocaleString()}
                          </span>
                        </div>

                        {/* Stage Selector & Chat Quick Actions */}
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          {/* Quick Stage Mover */}
                          <select 
                            value={lead.stage}
                            onChange={(e) => onUpdateLeadStage(lead.id, e.target.value as PipelineStage)}
                            className="bg-slate-50 border border-slate-200 text-[10px] text-slate-600 px-1.5 py-1 rounded-md focus:outline-none focus:border-indigo-500 cursor-pointer hover:bg-white"
                          >
                            <option value="new">New Lead</option>
                            <option value="contacted">Contacted</option>
                            <option value="qualified">Qualified</option>
                            <option value="meeting">Meeting</option>
                            <option value="won">Closed Won</option>
                          </select>

                          {/* Chat Link */}
                          <button 
                            onClick={() => handleOpenChat(lead.id)}
                            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                            title="Open in Sales Console"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
