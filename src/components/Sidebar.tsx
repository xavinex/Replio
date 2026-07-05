import { 
  LayoutDashboard, 
  Inbox, 
  Users, 
  BookOpen, 
  Sliders, 
  Bot, 
  Activity,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  unreadCount: number;
}

export default function Sidebar({ activeTab, setActiveTab, unreadCount }: SidebarProps) {
  const navItems = [
    { id: 'analytics', label: 'Dashboard & Insights', icon: LayoutDashboard },
    { id: 'inbox', label: 'Replio Inbox', icon: Inbox, badge: unreadCount },
    { id: 'crm', label: 'Lead CRM Pipeline', icon: Users },
    { id: 'kb', label: 'Knowledge Base', icon: BookOpen },
    { id: 'rules', label: 'Automation Rules', icon: Sliders },
  ];

  return (
    <div id="app-sidebar" className="w-64 bg-slate-900 flex flex-col h-full text-slate-300 flex-shrink-0">
      {/* Platform Branding */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
          <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
        </div>
        <span className="text-white font-bold text-xl tracking-tight">Replio</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200 group ${
                isActive
                  ? 'bg-white/10 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 transition-transform duration-200 ${
                  isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                <span>{item.label}</span>
              </div>
              {item.badge && item.badge > 0 ? (
                <span className="bg-indigo-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold shadow-sm">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* AI SDR Employee Health Indicator */}
      <div className="p-4 mt-auto">
        <div className="bg-indigo-600/20 border border-indigo-500/30 rounded-xl p-4">
          <div className="text-xs text-indigo-300 uppercase font-bold tracking-wider mb-2">Replio AI Status</div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-sm text-white font-medium">Online & Training</span>
          </div>
          <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
            <div className="bg-indigo-400 h-full w-4/5"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">820/1,000 interactions this month</p>
        </div>
      </div>
    </div>
  );
}
