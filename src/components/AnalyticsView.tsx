import { 
  TrendingUp, 
  Users, 
  Cpu, 
  Calendar,
  DollarSign,
  Award,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { Lead } from '../types';

interface AnalyticsViewProps {
  leads: Lead[];
  onSelectTab: (tab: 'inbox' | 'crm') => void;
  onSelectLead: (leadId: string) => void;
}

export default function AnalyticsView({ leads, onSelectTab, onSelectLead }: AnalyticsViewProps) {
  // Calculate dynamic stats
  const totalLeads = leads.length;
  const activePipelineValue = leads.reduce((sum, lead) => sum + (lead.stage !== 'won' ? lead.value : 0), 0);
  const closedWonValue = leads.reduce((sum, lead) => sum + (lead.stage === 'won' ? lead.value : 0), 0);
  const totalPipelineValue = leads.reduce((sum, lead) => sum + lead.value, 0);
  
  // High Priority leads (Lead score >= 85)
  const highPriorityLeads = leads.filter(l => l.leadScore >= 80);
  
  // Calculate Lead Score Distribution for Bar Chart
  const scoreSegments = [
    { name: 'Low (<70)', count: leads.filter(l => l.leadScore < 70).length, fill: '#ef4444' },
    { name: 'Medium (70-85)', count: leads.filter(l => l.leadScore >= 70 && l.leadScore < 85).length, fill: '#f59e0b' },
    { name: 'High (>=85)', count: leads.filter(l => l.leadScore >= 85).length, fill: '#10b981' }
  ];

  // AI SDR Weekly Performance Data
  const sdrActivityData = [
    { week: 'Wk 23', Autopilot: 38, HumanApproved: 12, ManualEdit: 4 },
    { week: 'Wk 24', Autopilot: 45, HumanApproved: 15, ManualEdit: 6 },
    { week: 'Wk 25', Autopilot: 62, HumanApproved: 18, ManualEdit: 3 },
    { week: 'Wk 26', Autopilot: 75, HumanApproved: 22, ManualEdit: 5 },
    { week: 'Wk 27', Autopilot: 94, HumanApproved: 19, ManualEdit: 2 }
  ];

  // Objections and topics handled
  const objectionData = [
    { name: 'Security & Compliance', value: 42, color: '#6366f1' },
    { name: 'Pricing & Discounts', value: 33, color: '#a855f7' },
    { name: 'Integrations & Deployment', value: 25, color: '#ec4899' }
  ];

  const cards = [
    {
      title: 'Total Active Pipeline',
      value: `$${activePipelineValue.toLocaleString()}`,
      subtitle: `Across ${leads.filter(l => l.stage !== 'won').length} active prospects`,
      icon: DollarSign,
      color: 'bg-indigo-50 text-indigo-600 border border-indigo-100'
    },
    {
      title: 'AI Handled (Autopilot)',
      value: '78.2%',
      subtitle: '+4.5% compared to last week',
      icon: Cpu,
      color: 'bg-emerald-50 text-emerald-600 border border-emerald-100'
    },
    {
      title: 'Avg. Response Speed',
      value: '1.2 min',
      subtitle: '99.5% within SLA guardrail',
      icon: Clock,
      color: 'bg-purple-50 text-purple-600 border border-purple-100'
    },
    {
      title: 'Meetings Booked',
      value: `${leads.filter(l => l.stage === 'meeting').length + 3}`,
      subtitle: '24.5% booking conversion rate',
      icon: Calendar,
      color: 'bg-pink-50 text-pink-600 border border-pink-100'
    }
  ];

  // Create a realistic action history based on actual lead data
  const activities = [
    {
      lead: 'Marcus Vance',
      company: 'FinTech Solutions',
      action: 'Replio drafted SOC2 security confirmation',
      time: '2 mins ago',
      type: 'draft',
      badge: 'Needs Review',
      badgeColor: 'bg-amber-50 text-amber-700 border border-amber-200'
    },
    {
      lead: 'Elena Rostova',
      company: 'SaaSify Inc.',
      action: 'Autopilot auto-sent Pro Tier 14-day trial credentials',
      time: '34 mins ago',
      type: 'sent',
      badge: 'Auto-Pilot',
      badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    },
    {
      lead: 'Siddharth Mehta',
      company: 'GrowthSpark',
      action: 'Replio drafted 20% Startup Discount application',
      time: '48 mins ago',
      type: 'draft',
      badge: 'Needs Review',
      badgeColor: 'bg-amber-50 text-amber-700 border border-amber-200'
    },
    {
      lead: 'Sarah Connor',
      company: 'Cyberdyne Systems',
      action: 'Meeting booked. Synced calendars via Calendly link',
      time: 'Yesterday',
      type: 'meeting',
      badge: 'Won/Booked',
      badgeColor: 'bg-indigo-50 text-indigo-700 border border-indigo-200'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-850 rounded-2xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-semibold text-2xl text-white tracking-tight mb-2">
              Welcome back to Replio Control Room
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Your AI Sales Employee (<span className="text-indigo-300 font-medium">Replio SDR</span>) is actively monitoring <span className="text-white font-semibold">{totalLeads} lead accounts</span>. Pricing rules and compliance guidelines are fully synchronized with the core LLM engine.
            </p>
          </div>
          <button 
            onClick={() => onSelectTab('inbox')}
            className="self-start md:self-auto bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition-all duration-200 flex items-center gap-2 shadow-sm"
          >
            Open Active Inbox
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i} 
              className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 transition-all duration-200 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`p-2.5 rounded-xl ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-2xl font-bold font-display text-slate-800 block">
                  {card.value}
                </span>
                <span className="text-xs text-slate-450 block">
                  {card.subtitle}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main SDR Response Area Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-base text-slate-800">
                Replio SDR Activity Over Time
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Shows autonomous autopilot replies scaling compared to manual reviews
              </p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-indigo-600">
                <span className="w-2 bg-indigo-500 rounded-full h-2"></span> Autopilot
              </span>
              <span className="flex items-center gap-1.5 text-purple-600">
                <span className="w-2 bg-purple-500 rounded-full h-2"></span> Human Approved
              </span>
              <span className="flex items-center gap-1.5 text-pink-600">
                <span className="w-2 bg-pink-500 rounded-full h-2"></span> Manual Edit
              </span>
            </div>
          </div>
          <div className="h-64 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sdrActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAuto" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="week" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                  labelStyle={{ color: '#475569', fontSize: '11px', fontWeight: 'bold' }}
                  itemStyle={{ fontSize: '11px', padding: '1px 0' }}
                />
                <Area type="monotone" dataKey="Autopilot" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAuto)" />
                <Area type="monotone" dataKey="HumanApproved" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorApproved)" />
                <Area type="monotone" dataKey="ManualEdit" stroke="#ec4899" strokeWidth={1.5} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Score Bar Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm">
          <div>
            <h3 className="font-display font-bold text-base text-slate-800">
              Lead Score Distribution
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Live segmentation of pipeline priority based on qualification checklists
            </p>
          </div>
          <div className="h-64 flex-1 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreSegments} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                  itemStyle={{ fontSize: '11px', color: '#1e293b' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {scoreSegments.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={1} stroke={entry.fill} strokeWidth={1.5} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Objection Topics Breakdown */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm">
          <div>
            <h3 className="font-display font-bold text-base text-slate-800">
              SDR Knowledge Triggers
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Top objections identified and handled by Replio's AI sales engine
            </p>
          </div>
          <div className="flex-1 flex flex-col justify-center space-y-4 py-4">
            {objectionData.map((obj, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium text-slate-700">{obj.name}</span>
                  <span className="font-mono text-slate-500 font-bold">{obj.value}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="rounded-full h-full" 
                    style={{ 
                      width: `${obj.value}%`, 
                      backgroundColor: obj.color
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Autonomous Activities Log */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-slate-800">
                Recent SDR Transactions
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Real-time record of Replio actions, drafts, and lead qualifications
              </p>
            </div>
            <button 
              onClick={() => onSelectTab('crm')}
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-500"
            >
              View Pipeline
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 pt-1 font-medium">Lead & Company</th>
                  <th className="pb-3 pt-1 font-medium">Action Performed</th>
                  <th className="pb-3 pt-1 font-medium text-right">Trigger Type</th>
                  <th className="pb-3 pt-1 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activities.map((act, i) => {
                  // Find the lead ID in current list to enable deep linking
                  const matchingLead = leads.find(l => l.name === act.lead);
                  
                  return (
                    <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="py-3">
                        <button 
                          onClick={() => {
                            if (matchingLead) {
                              onSelectLead(matchingLead.id);
                              onSelectTab('inbox');
                            }
                          }}
                          className="text-left cursor-pointer"
                        >
                          <span className="text-xs font-semibold text-slate-800 block hover:text-indigo-600 hover:underline">
                            {act.lead}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            {act.company}
                          </span>
                        </button>
                      </td>
                      <td className="py-3">
                        <span className="text-xs text-slate-650">
                          {act.action}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <span className={`inline-block text-[9px] font-semibold font-mono px-2 py-0.5 rounded-full border ${act.badgeColor}`}>
                          {act.badge}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <span className="text-[10px] text-slate-400 font-mono">
                          {act.time}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
