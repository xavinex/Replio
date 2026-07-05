import React, { useState } from 'react';
import { 
  Sliders, 
  Bot, 
  Zap, 
  Check, 
  HelpCircle, 
  AlertCircle,
  Play,
  Pause,
  Save,
  Undo
} from 'lucide-react';
import { AutomationRule } from '../types';

interface AutomationRulesViewProps {
  rules: AutomationRule[];
  onToggleRule: (id: string) => void;
  globalSystemPrompt: string;
  onUpdateGlobalSystemPrompt: (newPrompt: string) => void;
}

export default function AutomationRulesView({
  rules,
  onToggleRule,
  globalSystemPrompt,
  onUpdateGlobalSystemPrompt
}: AutomationRulesViewProps) {
  const [editablePrompt, setEditablePrompt] = useState(globalSystemPrompt);
  const [isSaved, setIsSaved] = useState(false);

  const handleSavePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGlobalSystemPrompt(editablePrompt);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleResetPrompt = () => {
    const defaultPrompt = `You are "Replio", an expert autonomous AI Sales Development Representative (SDR). Your goal is to guide prospects toward booking a meeting, answering product features, security audits, and discounts.`;
    setEditablePrompt(defaultPrompt);
  };

  return (
    <div className="space-y-6">
      {/* Rules Header */}
      <div>
        <h1 className="font-display font-semibold text-2xl text-slate-800 tracking-tight">
          AI Employee Automation Rules
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Adjust SDR behaviors, qualification thresholds, auto-pilot toggles, and edit the core LLM instructions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core System Instructions (Persona Editor) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
          <form onSubmit={handleSavePrompt} className="space-y-4 flex flex-col h-full">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100">
                  <Bot className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-800">Replio Global SDR Persona</h3>
                  <p className="text-[10px] text-slate-400">Core system prompt injected directly into the Gemini LLM</p>
                </div>
              </div>
              
              <button 
                type="button" 
                onClick={handleResetPrompt}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                title="Reset to standard SDR instruction"
              >
                <Undo className="w-3 h-3" /> Reset Default
              </button>
            </div>

            <div className="flex-1 space-y-2 pt-2">
              <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">
                System prompt & Instructions
              </label>
              <textarea
                value={editablePrompt}
                onChange={(e) => setEditablePrompt(e.target.value)}
                rows={12}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-4 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-mono leading-relaxed"
                placeholder="Type global system instructions here..."
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 flex items-center gap-1.5 max-w-sm">
                <AlertCircle className="w-3.5 h-3.5 text-indigo-550 shrink-0" />
                Changing these instructions immediately shifts how Replio handles objections when draft generation is triggered.
              </span>
              
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all duration-200 shadow-sm flex items-center gap-2 cursor-pointer"
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" /> System Saved!
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Instructions
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Action Triggers List */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm">
          <div className="pb-3 border-b border-slate-100 mb-4">
            <h3 className="font-display font-bold text-sm text-slate-800">Trigger Guidelines</h3>
            <p className="text-[10px] text-slate-400">Configure conditional rules for the SDR lifecycle</p>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto">
            {rules.map((rule) => (
              <div 
                key={rule.id}
                className={`p-4 border rounded-xl transition-all duration-200 ${
                  rule.enabled 
                    ? 'bg-slate-50 border-slate-200' 
                    : 'bg-slate-50/50 border-slate-100 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                      <Zap className={`w-3.5 h-3.5 ${rule.enabled ? 'text-indigo-600' : 'text-slate-450'}`} />
                      {rule.name}
                    </span>
                    <span className="text-[9px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.5 rounded-md font-semibold border border-slate-200">
                      {rule.trigger}
                    </span>
                  </div>

                  <button
                    onClick={() => onToggleRule(rule.id)}
                    className={`p-1 rounded-lg border transition-all cursor-pointer ${
                      rule.enabled 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:text-slate-700'
                    }`}
                    title={rule.enabled ? "Pause Automation Rule" : "Activate Automation Rule"}
                  >
                    {rule.enabled ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  </button>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                  {rule.description}
                </p>

                <div className="pt-2 border-t border-slate-100 flex justify-between text-[9px] font-mono text-slate-450">
                  <span>If: {rule.criteria}</span>
                  <span className="text-indigo-600 font-semibold">Action: {rule.action}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
