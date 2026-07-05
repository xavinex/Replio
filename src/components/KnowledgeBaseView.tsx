import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  BookOpen, 
  HelpCircle, 
  Check, 
  Edit3, 
  Save, 
  FileText,
  Clock,
  Sparkles,
  Search
} from 'lucide-react';
import { KBArticle, FAQItem } from '../types';

interface KnowledgeBaseViewProps {
  kbArticles: KBArticle[];
  faqs: FAQItem[];
  onAddArticle: (article: Omit<KBArticle, 'id' | 'lastUpdated'>) => void;
  onUpdateArticle: (id: string, updated: Partial<KBArticle>) => void;
  onDeleteArticle: (id: string) => void;
  onAddFaq: (faq: Omit<FAQItem, 'id'>) => void;
  onDeleteFaq: (id: string) => void;
}

export default function KnowledgeBaseView({
  kbArticles,
  faqs,
  onAddArticle,
  onUpdateArticle,
  onDeleteArticle,
  onAddFaq,
  onDeleteFaq
}: KnowledgeBaseViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'docs' | 'faqs'>('docs');
  const [searchQuery, setSearchQuery] = useState('');
  
  // States for adding a new article
  const [isAddingDoc, setIsAddingDoc] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'product' | 'pricing' | 'integration' | 'company' | 'other'>('product');
  const [newContent, setNewContent] = useState('');

  // States for adding a new FAQ
  const [isAddingFaq, setIsAddingFaq] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newFaqCategory, setNewFaqCategory] = useState('product');

  // State for editing an article
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddArticle({
      title: newTitle,
      category: newCategory,
      content: newContent
    });
    setNewTitle('');
    setNewContent('');
    setIsAddingDoc(false);
  };

  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    onAddFaq({
      question: newQuestion,
      answer: newAnswer,
      category: newFaqCategory
    });
    setNewQuestion('');
    setNewAnswer('');
    setIsAddingFaq(false);
  };

  const startEditing = (art: KBArticle) => {
    setEditingArticleId(art.id);
    setEditingContent(art.content);
  };

  const saveEditing = (id: string) => {
    onUpdateArticle(id, { content: editingContent });
    setEditingArticleId(null);
  };

  const filteredArticles = kbArticles.filter(art => 
    art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    art.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* KB Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-semibold text-2xl text-slate-800 tracking-tight">
            AI Employee Knowledge Base
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Publish internal documentation, discounts, and Q&As. Replio SDR trains and retrieves from this library in real-time.
          </p>
        </div>
        
        {/* Toggle Switch */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start md:self-auto">
          <button
            onClick={() => setActiveSubTab('docs')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              activeSubTab === 'docs' 
                ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Corporate Docs
          </button>
          <button
            onClick={() => setActiveSubTab('faqs')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              activeSubTab === 'faqs' 
                ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            SDR Q&A Sheet
          </button>
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder={activeSubTab === 'docs' ? "Search articles and manuals..." : "Search frequent Q&As..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-11 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
          />
        </div>

        {activeSubTab === 'docs' ? (
          <button
            onClick={() => setIsAddingDoc(!isAddingDoc)}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white" />
            Add Corporate Doc
          </button>
        ) : (
          <button
            onClick={() => setIsAddingFaq(!isAddingFaq)}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white" />
            Add FAQ Answer
          </button>
        )}
      </div>

      {/* Interactive Forms */}
      {isAddingDoc && (
        <form onSubmit={handleSaveDoc} className="bg-white border border-dashed border-indigo-300 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Add New Corporate Knowledge Article
            </h3>
            <button 
              type="button" 
              onClick={() => setIsAddingDoc(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Article Title</label>
              <input
                type="text"
                placeholder="e.g. AWS Multi-Account Scaling Rules"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              >
                <option value="product">Product Info</option>
                <option value="pricing">Pricing & Discounts</option>
                <option value="integration">Deployment & Integration</option>
                <option value="company">About Company</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Content Body (Detailed facts for LLM injection)</label>
            <textarea
              placeholder="Provide exact numbers, terms, and technical facts. The AI SDR will query this article directly to answer queries..."
              rows={4}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-3 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-sans"
              required
            ></textarea>
          </div>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-colors shadow-sm cursor-pointer"
          >
            Add Article to LLM Library
          </button>
        </form>
      )}

      {isAddingFaq && (
        <form onSubmit={handleSaveFaq} className="bg-white border border-dashed border-indigo-300 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Add Frequent Customer FAQ Question & Answer
            </h3>
            <button 
              type="button" 
              onClick={() => setIsAddingFaq(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Customer Question</label>
              <input
                type="text"
                placeholder="e.g. Do you support PostgreSQL on Azure?"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Category</label>
              <input
                type="text"
                placeholder="e.g. Technical"
                value={newFaqCategory}
                onChange={(e) => setNewFaqCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Ideal Answer (Exactly what the AI should draft)</label>
            <textarea
              placeholder="e.g. Yes! We offer complete support for Azure PostgreSQL clusters starting from Pro plan..."
              rows={3}
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-3 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              required
            ></textarea>
          </div>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-colors shadow-sm cursor-pointer"
          >
            Save FAQ to Sales Playbook
          </button>
        </form>
      )}

      {/* Library Lists */}
      {activeSubTab === 'docs' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((art) => (
            <div 
              key={art.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 shadow-sm"
            >
              <div className="space-y-4">
                {/* Meta details */}
                <div className="flex items-center justify-between">
                  <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full border border-indigo-150 uppercase tracking-wide">
                    {art.category}
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => onDeleteArticle(art.id)}
                      className="text-slate-450 hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Delete Article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display font-bold text-slate-800 text-base flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400" />
                    {art.title}
                  </h3>
                  
                  {editingArticleId === art.id ? (
                    <div className="space-y-3 mt-2">
                      <textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        rows={6}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-3 rounded-xl text-xs focus:outline-none focus:border-indigo-500 font-mono"
                      />
                      <div className="flex gap-2">
                        <button 
                          onClick={() => saveEditing(art.id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Save className="w-3 h-3" /> Save Changes
                        </button>
                        <button 
                          onClick={() => setEditingArticleId(null)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-650 leading-relaxed line-clamp-4 whitespace-pre-line">
                      {art.content}
                    </p>
                  )}
                </div>
              </div>

              {editingArticleId !== art.id && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Last sync: {art.lastUpdated}
                  </span>
                  
                  <button 
                    onClick={() => startEditing(art)}
                    className="text-indigo-600 hover:text-indigo-500 font-semibold flex items-center gap-1 text-[11px] cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit Article
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFaqs.map((faq) => (
            <div 
              key={faq.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 transition-all duration-200 flex items-start gap-4 shadow-sm"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100 shrink-0">
                <HelpCircle className="w-4 h-4 text-indigo-600" />
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-semibold text-slate-850 text-sm">
                    {faq.question}
                  </h4>
                  
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase font-mono border border-slate-200">
                      {faq.category}
                    </span>
                    <button 
                      onClick={() => onDeleteFaq(faq.id)}
                      className="text-slate-450 hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
