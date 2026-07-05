import { useState } from 'react';
import { 
  Search, 
  Send, 
  Check, 
  Bot, 
  User, 
  Brain, 
  Sparkles, 
  ShieldAlert, 
  Edit3, 
  RefreshCw, 
  Linkedin, 
  Globe, 
  Phone, 
  Mail,
  Loader2,
  CheckSquare,
  Square,
  ArrowRight,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { Lead, Message, KBArticle, FAQItem, AutomationRule } from '../types';

interface InboxViewProps {
  leads: Lead[];
  selectedLeadId: string | null;
  onSelectLead: (leadId: string) => void;
  kbArticles: KBArticle[];
  faqs: FAQItem[];
  rules: AutomationRule[];
  onUpdateLeadMessages: (leadId: string, messages: Message[]) => void;
  onUpdateLeadScore: (leadId: string, score: number) => void;
  onUpdateLeadAutopilot: (leadId: string, autoPilot: boolean) => void;
  onUpdateLeadNotes: (leadId: string, notes: string) => void;
  onUpdateLeadQualification: (leadId: string, qualification: Lead['qualification']) => void;
}

export default function InboxView({
  leads,
  selectedLeadId,
  onSelectLead,
  kbArticles,
  faqs,
  rules,
  onUpdateLeadMessages,
  onUpdateLeadScore,
  onUpdateLeadAutopilot,
  onUpdateLeadNotes,
  onUpdateLeadQualification
}: InboxViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'needs_review' | 'autopilot'>('all');
  
  // Simulation states
  const [isSimulatingCustomer, setIsSimulatingCustomer] = useState(false);
  const [isAiDrafting, setIsAiDrafting] = useState(false);
  const [simulationPrompt, setSimulationPrompt] = useState('');
  
  // Manual edit draft state
  const [isEditingDraft, setIsEditingDraft] = useState(false);
  const [editedDraftText, setEditedDraftText] = useState('');

  // Find selected lead
  const selectedLead = leads.find(l => l.id === selectedLeadId) || leads[0];

  // Recalculate lead score based on qualification status
  const recalculateLeadScore = (qual: Lead['qualification']) => {
    let score = 20; // base score
    if (qual.budget.status === 'passed') score += 20;
    if (qual.timeline.status === 'passed') score += 20;
    if (qual.authority.status === 'passed') score += 20;
    if (qual.needsMatch.status === 'passed') score += 20;
    return score;
  };

  // Filter leads queue
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchQuery.toLowerCase());
    
    const hasPendingDraft = lead.messages.some(m => m.status === 'draft');
    
    if (filterType === 'needs_review') {
      return matchesSearch && hasPendingDraft;
    }
    if (filterType === 'autopilot') {
      return matchesSearch && lead.autoPilot;
    }
    return matchesSearch;
  });

  // Handle Qualification toggle
  const handleQualToggle = (key: keyof Lead['qualification']) => {
    if (!selectedLead) return;
    const currentQual = selectedLead.qualification[key];
    const newStatus = currentQual.status === 'passed' ? 'pending' : currentQual.status === 'pending' ? 'failed' : 'passed';
    
    const updatedQual = {
      ...selectedLead.qualification,
      [key]: {
        ...currentQual,
        status: newStatus,
        details: newStatus === 'passed' ? 'Criteria verified' : newStatus === 'failed' ? 'Failed criteria match' : 'Awaiting verification'
      }
    };

    onUpdateLeadQualification(selectedLead.id, updatedQual);
    
    // Auto update lead score
    const newScore = recalculateLeadScore(updatedQual);
    onUpdateLeadScore(selectedLead.id, newScore);
  };

  // TRIGGER SIMULATED LEAD MESSAGE & AUTO-REPLY DRAFT (Gemini API Integration)
  const triggerSimulation = async (profileType: string, customQuestion?: string) => {
    if (!selectedLead || isSimulatingCustomer || isAiDrafting) return;
    setIsSimulatingCustomer(true);
    setIsEditingDraft(false);

    // Clear any pending draft before triggering a new turn
    const cleanedMessages = selectedLead.messages.filter(m => m.status !== 'draft');

    // 1. Generate client message via backend simulation API
    let simulatedText = customQuestion || "";
    try {
      if (!customQuestion) {
        const response = await fetch('/api/generate-customer-message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadProfile: profileType,
            company: selectedLead.company,
            conversation: cleanedMessages
          })
        });
        const data = await response.json();
        simulatedText = data.text;
      }
    } catch (err) {
      console.error("Simulation request failed, fallback used:", err);
      simulatedText = "That sounds interesting, but we have compliance guidelines around SOC2. Can you explain how you handle database queries securely?";
    }

    const leadMsg: Message = {
      id: `sim-lead-${Date.now()}`,
      sender: 'lead',
      text: simulatedText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...cleanedMessages, leadMsg];
    onUpdateLeadMessages(selectedLead.id, updatedMessages);
    setIsSimulatingCustomer(false);

    // If Autopilot is enabled, send immediately; otherwise, generate a golden draft
    triggerAiDraft(updatedMessages);
  };

  // TRIGGER AI DRAFT GENERATOR
  const triggerAiDraft = async (currentMessages: Message[]) => {
    if (!selectedLead || isAiDrafting) return;
    setIsAiDrafting(true);

    try {
      const response = await fetch('/api/generate-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadName: selectedLead.name,
          company: selectedLead.company,
          conversation: currentMessages,
          knowledgeBase: kbArticles,
          rules: rules.filter(r => r.enabled),
          leadScore: selectedLead.leadScore,
          stage: selectedLead.stage
        })
      });
      const data = await response.json();

      const aiDraftMsg: Message = {
        id: `sim-ai-${Date.now()}`,
        sender: 'ai',
        text: data.draft || "Hi, thank you for reaching out. Let me coordinate with our integrations lead to review your systems.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: selectedLead.autoPilot ? 'sent' : 'draft',
        reasoning: data.reasoning || "Analyzed inbound query. Consulted standard FAQ dataset to construct reply."
      };

      onUpdateLeadMessages(selectedLead.id, [...currentMessages, aiDraftMsg]);
    } catch (err) {
      console.error("AI drafting failed, fallback used:", err);
      const aiDraftMsg: Message = {
        id: `sim-ai-${Date.now()}`,
        sender: 'ai',
        text: "Thank you for sharing that. I completely understand your focus on data privacy. ScaleFlow operates purely on metadata metrics via secure, read-only IAM roles, and we never copy or store customer databases. Would a short 10-minute sync this Wednesday help clarify our architecture?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: selectedLead.autoPilot ? 'sent' : 'draft',
        reasoning: "Objection identified: Security & Compliance. Addressed zero-storage policy and proposed 10-minute sync."
      };
      onUpdateLeadMessages(selectedLead.id, [...currentMessages, aiDraftMsg]);
    } finally {
      setIsAiDrafting(false);
    }
  };

  // APPROVE & SEND DRAFT
  const handleApproveDraft = (msgId: string) => {
    if (!selectedLead) return;
    const updated = selectedLead.messages.map(m => {
      if (m.id === msgId) {
        return { ...m, status: 'sent' as const };
      }
      return m;
    });
    onUpdateLeadMessages(selectedLead.id, updated);
    setIsEditingDraft(false);
  };

  // MANUALLY EDIT AND SEND DRAFT
  const handleStartEditing = (text: string) => {
    setEditedDraftText(text);
    setIsEditingDraft(true);
  };

  const handleSaveAndSendEdited = (msgId: string) => {
    if (!selectedLead) return;
    const updated = selectedLead.messages.map(m => {
      if (m.id === msgId) {
        return { 
          ...m, 
          text: editedDraftText, 
          status: 'sent' as const,
          reasoning: m.reasoning + " (Edited and approved by Human Administrator)"
        };
      }
      return m;
    });
    onUpdateLeadMessages(selectedLead.id, updated);
    setIsEditingDraft(false);
  };

  // QUICK SIMULATION PRESETS
  const simulationPresets = [
    { label: "🔒 Ask SOC2 Security", profile: selectedLead?.profileType, question: "We run our main ledgers in AWS. Does ScaleFlow have SOC2 compliance, and how is database credential data stored?" },
    { label: "💰 Request Startup Discount", profile: selectedLead?.profileType, question: "We are currently pre-revenue with small AWS spend. Is there any discount available for early-stage startup founders?" },
    { label: "📅 Agree & Book Demo", profile: selectedLead?.profileType, question: "Thanks for explaining. Yes, our database CPU spikes on Monday mornings. Please send a calendar link to book a quick architect session." }
  ];

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 overflow-hidden">
      {/* 1. LEFT SIDEBAR: LEAD CONVERSATIONS QUEUE */}
      <div className="w-80 border border-slate-200 bg-white flex flex-col h-full overflow-hidden rounded-2xl shadow-sm">
        {/* Search Queue */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search leads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 border-none text-slate-800 pl-9 pr-3 py-1.5 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Queue Filters */}
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {(['all', 'needs_review', 'autopilot'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`flex-1 text-[10px] font-semibold py-1 rounded-md transition-all uppercase tracking-wide ${
                  filterType === t 
                    ? 'bg-white text-slate-800 shadow-sm font-bold' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Lead List Cards */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
          {filteredLeads.map((lead) => {
            const isSelected = lead.id === selectedLead?.id;
            const hasPendingDraft = lead.messages.some(m => m.status === 'draft');
            const lastMsg = lead.messages[lead.messages.length - 1];

            return (
              <button
                key={lead.id}
                id={`lead-card-${lead.id}`}
                onClick={() => {
                  onSelectLead(lead.id);
                  setIsEditingDraft(false);
                }}
                className={`w-full text-left p-3.5 rounded-xl transition-all duration-200 flex items-start gap-3 border relative ${
                  isSelected 
                    ? 'bg-indigo-50/50 border-indigo-100 shadow-[inset_0_0_10px_rgba(99,102,241,0.02)]' 
                    : 'hover:bg-slate-50 border-transparent'
                }`}
              >
                {/* Active left bar indicator */}
                {isSelected && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-l-xl"></div>
                )}

                {/* Avatar */}
                <div className="relative shrink-0">
                  <img 
                    src={lead.avatar} 
                    alt={lead.name} 
                    className="w-10 h-10 rounded-xl object-cover border border-slate-100"
                  />
                  {lead.autoPilot ? (
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white border border-slate-200 flex items-center justify-center">
                      <Bot className="w-2.5 h-2.5 text-indigo-500" />
                    </span>
                  ) : null}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-indigo-600 font-bold font-mono uppercase tracking-wider">
                      {lead.company}
                    </span>
                    <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-md ${
                      lead.leadScore >= 85 ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      Score {lead.leadScore}
                    </span>
                  </div>

                  <span className="text-xs font-bold text-slate-800 block truncate">
                    {lead.name}
                  </span>

                  <p className="text-[10px] text-slate-500 truncate mt-1">
                    {lastMsg ? lastMsg.text : 'No conversation started'}
                  </p>
                </div>

                {/* Pending review dot indicator */}
                {hasPendingDraft && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-2 shadow-[0_0_8px_#f59e0b]"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. MIDDLE COLUMN: INTERACTIVE SALES CONSOLE */}
      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col h-full overflow-hidden shadow-sm">
        {selectedLead ? (
          <>
            {/* Console Header */}
            <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={selectedLead.avatar} 
                  alt={selectedLead.name} 
                  className="w-10 h-10 rounded-xl object-cover border border-slate-100"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-slate-800 text-sm">
                      {selectedLead.name}
                    </span>
                    <span className="text-[10px] text-slate-400">·</span>
                    <span className="text-xs text-slate-500 font-semibold uppercase font-mono">
                      {selectedLead.company}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 block">
                    {selectedLead.role}
                  </span>
                </div>
              </div>

              {/* Autopilot Persisted Toggle */}
              <div className="flex items-center gap-3 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-600 font-semibold tracking-wider uppercase font-mono">
                  Autopilot
                </span>
                <button
                  onClick={() => onUpdateLeadAutopilot(selectedLead.id, !selectedLead.autoPilot)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    selectedLead.autoPilot ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                      selectedLead.autoPilot ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Conversation Timeline */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {selectedLead.messages.map((msg) => {
                const isLead = msg.sender === 'lead';
                const isSystem = msg.sender === 'system';
                const isDraft = msg.status === 'draft';

                if (isSystem) {
                  return (
                    <div key={msg.id} className="text-center py-2">
                      <span className="inline-block bg-slate-100 border border-slate-200 text-[10px] text-slate-500 px-3 py-1 rounded-full font-mono">
                        {msg.text}
                      </span>
                    </div>
                  );
                }

                return (
                  <div 
                    key={msg.id}
                    className={`flex flex-col ${isLead ? 'items-start' : 'items-end'} max-w-full`}
                  >
                    {/* Header */}
                    <span className="text-[9px] text-slate-400 font-semibold font-mono uppercase tracking-wider mb-1 flex items-center gap-1">
                      {isLead ? (
                        <>
                          <User className="w-2.5 h-2.5 text-slate-400" /> {selectedLead.name}
                        </>
                      ) : (
                        <>
                          <Bot className="w-2.5 h-2.5 text-indigo-500" /> Replio SDR
                        </>
                      )}
                      <span>·</span>
                      <span>{msg.timestamp}</span>
                    </span>

                    {/* Bubble */}
                    {isDraft ? (
                      /* Draft Golden Sandbox Card */
                      <div className="w-full bg-[#fef3c7]/20 border border-dashed border-amber-400/60 rounded-2xl p-5 space-y-4 relative overflow-hidden shadow-sm">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
                        
                        {/* Header info */}
                        <div className="flex items-center justify-between pb-3 border-b border-amber-150">
                          <div className="flex items-center gap-2">
                            <Brain className="w-4 h-4 text-amber-600 animate-pulse" />
                            <span className="text-xs font-bold text-amber-700 uppercase tracking-wide font-mono">
                              Replio SDR Draft Ready for Review
                            </span>
                          </div>
                          
                          <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-mono border border-amber-200">
                            Co-Pilot Review Queue
                          </span>
                        </div>

                        {/* Co-Pilot reasoning block */}
                        {msg.reasoning && (
                          <div className="bg-[#fffbeb] border border-amber-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
                            <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-slate-800 block mb-0.5">SDR Logic Reasoning:</strong>
                              {msg.reasoning}
                            </div>
                          </div>
                        )}

                        {/* Text Draft Area */}
                        {isEditingDraft ? (
                          <div className="space-y-2">
                            <textarea
                              value={editedDraftText}
                              onChange={(e) => setEditedDraftText(e.target.value)}
                              rows={5}
                              className="w-full bg-white border border-slate-200 text-slate-800 p-3 rounded-xl text-xs focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSaveAndSendEdited(msg.id)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" /> Approve & Send Custom Response
                              </button>
                              <button
                                onClick={() => setIsEditingDraft(false)}
                                className="bg-slate-200 hover:bg-slate-300 text-slate-600 text-[10px] px-3 py-1.5 rounded-lg transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line p-1">
                              {msg.text}
                            </p>
                            
                            <div className="flex flex-wrap items-center gap-3 pt-2">
                              <button
                                onClick={() => handleApproveDraft(msg.id)}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-[11px] px-4 py-2 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-indigo-600/15"
                              >
                                <Check className="w-4 h-4 text-emerald-300" /> Approve & Send Reply
                              </button>
                              
                              <button
                                onClick={() => handleStartEditing(msg.text)}
                                className="bg-white hover:bg-slate-50 text-slate-700 text-[11px] px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors border border-slate-200"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-slate-400" /> Edit Draft
                              </button>

                              <button
                                onClick={() => triggerAiDraft(selectedLead.messages.filter(m => m.id !== msg.id))}
                                className="bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 text-[11px] px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors border border-slate-200"
                                title="Regenerate reply using updated knowledge/prompts"
                              >
                                <RefreshCw className="w-3.5 h-3.5" /> Regenerate Draft
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Regular Sent / Customer Message Bubble */
                      <div className={`p-4 rounded-2xl max-w-lg text-xs leading-relaxed ${
                        isLead 
                          ? 'bg-white text-slate-700 rounded-tl-none border border-slate-100 shadow-sm' 
                          : 'bg-indigo-600 text-white rounded-tr-none shadow-sm'
                      }`}>
                        <p className="whitespace-pre-line">{msg.text}</p>
                        
                        {!isLead && (
                          <div className="mt-2.5 pt-2.5 border-t border-white/10 flex justify-between items-center text-[9px] text-indigo-200 font-mono">
                            <span className="flex items-center gap-1">
                              <Check className="w-3 h-3 text-emerald-300" /> 
                              {msg.reasoning?.includes("Human") ? "Approved by Human" : "Auto-Sent (Autopilot)"}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Inbound/Outbound loading spinners */}
              {isSimulatingCustomer && (
                <div className="flex items-center gap-2 text-slate-400 py-2 self-start">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                  <span className="text-[11px] font-medium font-sans">Prospect typing objections...</span>
                </div>
              )}

              {isAiDrafting && (
                <div className="flex items-center gap-2 text-indigo-500 py-2 self-end">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                  <span className="text-[11px] font-mono font-medium">Replio SDR querying Knowledge Base & drafting response...</span>
                </div>
              )}
            </div>

            {/* Interactive Lead Simulation Objections Panel */}
            <div className="p-4 border-t border-slate-200 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Sim-Sandbox Objections Playground
                </span>
                
                <span className="text-[10px] text-slate-400 font-mono">
                  Test Replio's responses in real-time
                </span>
              </div>

              {/* Quick Preset objection chips */}
              <div className="flex flex-wrap gap-2">
                {simulationPresets.map((preset, i) => (
                  <button
                    key={i}
                    onClick={() => triggerSimulation(preset.profile, preset.question)}
                    disabled={isSimulatingCustomer || isAiDrafting}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-semibold px-3 py-1.5 rounded-xl transition-all hover:border-indigo-500/40 hover:text-indigo-600 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Custom prompt simulation */}
              <div className="flex gap-2 relative mt-1.5">
                <input
                  type="text"
                  placeholder="Simulate custom lead message or objection (e.g., 'What about GCP support?')..."
                  value={simulationPrompt}
                  onChange={(e) => setSimulationPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && simulationPrompt.trim()) {
                      triggerSimulation(selectedLead.profileType, simulationPrompt);
                      setSimulationPrompt('');
                    }
                  }}
                  disabled={isSimulatingCustomer || isAiDrafting}
                  className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 pl-4 pr-12 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                />
                
                <button
                  onClick={() => {
                    if (simulationPrompt.trim()) {
                      triggerSimulation(selectedLead.profileType, simulationPrompt);
                      setSimulationPrompt('');
                    }
                  }}
                  disabled={!simulationPrompt.trim() || isSimulatingCustomer || isAiDrafting}
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-slate-150 hover:bg-indigo-600 hover:text-white text-slate-500 transition-colors disabled:opacity-50"
                  title="Inject simulated message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <Bot className="w-12 h-12 text-slate-300 mb-4 animate-pulse" />
            <p className="text-sm">Please select a lead from the queue to manage chats</p>
          </div>
        )}
      </div>

      {/* 3. RIGHT COLUMN: CRM PROFILE & BANT INTEL */}
      <div className="w-80 bg-white border border-slate-200 rounded-2xl flex flex-col h-full overflow-hidden p-5 space-y-5 shadow-sm">
        {selectedLead ? (
          <>
            {/* Quick Metadata */}
            <div className="space-y-4 pb-4 border-b border-slate-150">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono block">
                Lead Information
              </span>

              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate text-slate-700">{selectedLead.email}</span>
                </div>
                {selectedLead.phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-slate-700">{selectedLead.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-700">{selectedLead.country || 'Not specified'}</span>
                </div>
                {selectedLead.linkedin && (
                  <div className="flex items-center gap-2.5">
                    <Linkedin className="w-4 h-4 text-indigo-500 shrink-0" />
                    <a href={`https://${selectedLead.linkedin}`} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline truncate">
                      {selectedLead.linkedin}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* BANT Qualification Checklist */}
            <div className="space-y-4 pb-4 border-b border-slate-150 flex-1 overflow-y-auto pr-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                  SDR BANT Qualification
                </span>
                
                <span className="bg-indigo-50 text-indigo-700 text-[9px] font-mono px-2 py-0.5 rounded-full border border-indigo-100">
                  Score: {selectedLead.leadScore}/100
                </span>
              </div>

              {/* BANT items */}
              <div className="space-y-3 pt-1">
                {(Object.keys(selectedLead.qualification) as Array<keyof Lead['qualification']>).map((key) => {
                  const item = selectedLead.qualification[key];
                  const status = item.status;
                  
                  return (
                    <div 
                      key={key} 
                      className="p-3 bg-slate-50/50 border border-slate-200/60 rounded-xl space-y-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 capitalize">
                          {key === 'needsMatch' ? 'Needs Match' : key}
                        </span>

                        <button 
                          onClick={() => handleQualToggle(key)}
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                            status === 'passed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            status === 'failed' ? 'bg-red-50 text-red-700 border-red-200' :
                            'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {status.toUpperCase()}
                        </button>
                      </div>
                      
                      <span className="text-[10px] text-slate-400 block">
                        {item.details}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Admin Notes */}
            <div className="space-y-2 pt-2 shrink-0">
              <label className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
                SDR Employee Lead Notes
              </label>
              <textarea
                value={selectedLead.notes || ''}
                onChange={(e) => onUpdateLeadNotes(selectedLead.id, e.target.value)}
                placeholder="Add special context for the AI employee here..."
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-3 rounded-xl text-xs focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
            No profile loaded
          </div>
        )}
      </div>
    </div>
  );
}
