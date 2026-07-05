import { useState } from 'react';
import { 
  INITIAL_LEADS, 
  INITIAL_KB_ARTICLES, 
  INITIAL_FAQS, 
  INITIAL_RULES 
} from './data';
import { Lead, Message, KBArticle, FAQItem, AutomationRule, PipelineStage } from './types';
import Sidebar from './components/Sidebar';
import AnalyticsView from './components/AnalyticsView';
import InboxView from './components/InboxView';
import CrmPipelineView from './components/CrmPipelineView';
import KnowledgeBaseView from './components/KnowledgeBaseView';
import AutomationRulesView from './components/AutomationRulesView';
import { Sparkles, Calendar, User, ShieldCheck } from 'lucide-react';

export default function App() {
  // Shared persistent state across SaaS screens
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [kbArticles, setKbArticles] = useState<KBArticle[]>(INITIAL_KB_ARTICLES);
  const [faqs, setFaqs] = useState<FAQItem[]>(INITIAL_FAQS);
  const [rules, setRules] = useState<AutomationRule[]>(INITIAL_RULES);
  
  const [activeTab, setActiveTab] = useState<'analytics' | 'inbox' | 'crm' | 'kb' | 'rules'>('analytics');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(INITIAL_LEADS[0].id);
  
  const [globalSystemPrompt, setGlobalSystemPrompt] = useState<string>(
    `You are "Replio", an expert autonomous AI Sales Development Representative (SDR) employed by our SaaS company. Your goal is to communicate with a lead, qualify them based on the company's rules, handle objections, and guide them to book a meeting or take the next step.`
  );

  // Unread messages / review queue count (leads with pending drafts)
  const pendingReviewCount = leads.filter(l => l.messages.some(m => m.status === 'draft')).length;

  // -- LEAD STATE UPDATE HANDLERS --
  const handleUpdateLeadMessages = (leadId: string, messages: Message[]) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, messages } : l));
  };

  const handleUpdateLeadScore = (leadId: string, score: number) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, leadScore: score } : l));
  };

  const handleUpdateLeadAutopilot = (leadId: string, autoPilot: boolean) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, autoPilot } : l));
  };

  const handleUpdateLeadNotes = (leadId: string, notes: string) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, notes } : l));
  };

  const handleUpdateLeadQualification = (leadId: string, qualification: Lead['qualification']) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, qualification } : l));
  };

  const handleUpdateLeadStage = (leadId: string, stage: PipelineStage) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage } : l));
  };

  // -- KNOWLEDGE BASE HANDLERS --
  const handleAddArticle = (newArticle: Omit<KBArticle, 'id' | 'lastUpdated'>) => {
    const art: KBArticle = {
      ...newArticle,
      id: `kb-${Date.now()}`,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    setKbArticles(prev => [art, ...prev]);
  };

  const handleUpdateArticle = (id: string, updatedFields: Partial<KBArticle>) => {
    setKbArticles(prev => prev.map(a => a.id === id ? { 
      ...a, 
      ...updatedFields, 
      lastUpdated: new Date().toISOString().split('T')[0] 
    } : a));
  };

  const handleDeleteArticle = (id: string) => {
    setKbArticles(prev => prev.filter(a => a.id !== id));
  };

  const handleAddFaq = (newFaq: Omit<FAQItem, 'id'>) => {
    const faq: FAQItem = {
      ...newFaq,
      id: `faq-${Date.now()}`
    };
    setFaqs(prev => [...prev, faq]);
  };

  const handleDeleteFaq = (id: string) => {
    setFaqs(prev => prev.filter(f => f.id !== id));
  };

  // -- AUTOMATION RULE HANDLERS --
  const handleToggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  // Simple Add Lead helper (for mock purposes, fits CRM expansion)
  const handleAddNewLead = (newLead: Omit<Lead, 'id' | 'messages'>) => {
    const lead: Lead = {
      ...newLead,
      id: `lead-${Date.now()}`,
      messages: [
        {
          id: `m-init-${Date.now()}`,
          sender: 'system',
          text: 'Lead workspace initialized via form submission.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };
    setLeads(prev => [lead, ...prev]);
  };

  return (
    <div id="replio-app-root" className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Sidebar navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        unreadCount={pendingReviewCount} 
      />

      {/* Main SaaS Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Universal SaaS Header */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-2 py-0.5 rounded-full border border-indigo-100 uppercase font-mono tracking-wider">
              Control Room
            </span>
            <span className="text-slate-400">/</span>
            <h2 className="text-sm font-semibold text-slate-800 font-display capitalize">
              {activeTab === 'analytics' ? 'Performance Cockpit' : activeTab.replace('_', ' ')}
            </h2>
          </div>

          {/* User Email & Active Date info */}
          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-2 text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span className="font-mono">July 5, 2026</span>
            </div>

            <div className="flex items-center gap-2 text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              <div className="w-5 h-5 bg-indigo-500 rounded-md flex items-center justify-center">
                <User className="w-3 h-3 text-white" />
              </div>
              <span className="font-mono font-medium max-w-[140px] truncate">
                salmanmalik82817@gmail.com
              </span>
            </div>
          </div>
        </header>

        {/* Dynamic Workspace Container */}
        <main className="flex-1 overflow-y-auto p-8 bg-slate-50 relative">
          <div className="max-w-7xl mx-auto h-full">
            {activeTab === 'analytics' && (
              <AnalyticsView 
                leads={leads} 
                onSelectTab={(tab) => setActiveTab(tab as any)} 
                onSelectLead={(id) => setSelectedLeadId(id)} 
              />
            )}

            {activeTab === 'inbox' && (
              <InboxView 
                leads={leads}
                selectedLeadId={selectedLeadId}
                onSelectLead={setSelectedLeadId}
                kbArticles={kbArticles}
                faqs={faqs}
                rules={rules}
                onUpdateLeadMessages={handleUpdateLeadMessages}
                onUpdateLeadScore={handleUpdateLeadScore}
                onUpdateLeadAutopilot={handleUpdateLeadAutopilot}
                onUpdateLeadNotes={handleUpdateLeadNotes}
                onUpdateLeadQualification={handleUpdateLeadQualification}
              />
            )}

            {activeTab === 'crm' && (
              <CrmPipelineView 
                leads={leads}
                onSelectLead={setSelectedLeadId}
                onSelectTab={(tab) => setActiveTab(tab as any)}
                onUpdateLeadStage={handleUpdateLeadStage}
                onAddNewLead={handleAddNewLead}
              />
            )}

            {activeTab === 'kb' && (
              <KnowledgeBaseView 
                kbArticles={kbArticles}
                faqs={faqs}
                onAddArticle={handleAddArticle}
                onUpdateArticle={handleUpdateArticle}
                onDeleteArticle={handleDeleteArticle}
                onAddFaq={handleAddFaq}
                onDeleteFaq={handleDeleteFaq}
              />
            )}

            {activeTab === 'rules' && (
              <AutomationRulesView 
                rules={rules}
                onToggleRule={handleToggleRule}
                globalSystemPrompt={globalSystemPrompt}
                onUpdateGlobalSystemPrompt={setGlobalSystemPrompt}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
