export type MessageSender = 'lead' | 'ai' | 'user' | 'system';

export type MessageStatus = 'draft' | 'approved' | 'sent' | 'sending' | 'failed';

export interface Message {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: string; // ISO string or human-readable (e.g. "10:32 AM")
  status?: MessageStatus;
  reasoning?: string; // AI's sales strategy thought process
}

export interface QualificationData {
  budget: { status: 'passed' | 'failed' | 'pending'; details: string };
  timeline: { status: 'passed' | 'failed' | 'pending'; details: string };
  authority: { status: 'passed' | 'failed' | 'pending'; details: string };
  needsMatch: { status: 'passed' | 'failed' | 'pending'; details: string };
}

export type PipelineStage = 'new' | 'contacted' | 'qualified' | 'meeting' | 'won';

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  avatar: string;
  leadScore: number;
  stage: PipelineStage;
  value: number; // Potential pipeline value
  source: string;
  phone?: string;
  country?: string;
  linkedin?: string;
  autoPilot: boolean;
  qualification: QualificationData;
  messages: Message[];
  notes?: string;
  profileType: string; // "Enterprise CTO", "Skeptical Founder", "Busy VP", etc.
}

export interface KBArticle {
  id: string;
  title: string;
  category: 'product' | 'pricing' | 'integration' | 'company' | 'other';
  content: string;
  lastUpdated: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  criteria: string;
  action: string;
  description: string;
  enabled: boolean;
}
