import { Lead, KBArticle, FAQItem, AutomationRule } from './types';

export const INITIAL_KB_ARTICLES: KBArticle[] = [
  {
    id: 'kb-1',
    title: 'ScaleFlow Product Overview & Core Value Prop',
    category: 'product',
    content: 'ScaleFlow is an automated AI Infrastructure Optimization platform. It plugs into AWS, GCP, and Azure to dynamically scale, cache, and optimize query performance, saving companies 40% on monthly cloud databases and computing costs. It sets up in 10 minutes via read-only cloud IAM roles, requiring zero code changes or downtime.',
    lastUpdated: '2026-06-28'
  },
  {
    id: 'kb-2',
    title: 'Pricing Tiers, Licensing & Discount Guidelines',
    category: 'pricing',
    content: '1. Starter: $299/mo, up to $5k cloud spend optimized, standard support.\n2. Pro: $899/mo, up to $25k cloud spend optimized, 24/7 priority support, custom dashboard.\n3. Enterprise: Custom quotation, for over $25k cloud spend, SLA guarantees, designated solutions architect.\n\nDiscounts: Startups with less than $1M funding are eligible for a 20% discount on the Pro tier for the first 12 months. Paid annually gets an automatic 15% discount.',
    lastUpdated: '2026-07-01'
  },
  {
    id: 'kb-3',
    title: 'Security, Compliance, Data Privacy & GDPR',
    category: 'integration',
    content: 'ScaleFlow is SOC2 Type II Certified, GDPR Compliant, and HIPAA Ready. We NEVER store customer operational or transactional data. ScaleFlow operates purely on cloud resource metadata (CPU utilization, query timings, index sizes) via secure, restricted IAM roles. All credentials and configurations are encrypted at rest with AES-256 and in transit with TLS 1.3.',
    lastUpdated: '2026-07-04'
  }
];

export const INITIAL_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'How long does integration take?',
    answer: 'Integration takes under 10 minutes. It requires provisioning a read-only cross-account IAM role in AWS, GCP, or Azure, and does not require code changes, agents to be installed, or downtime.',
    category: 'product'
  },
  {
    id: 'faq-2',
    question: 'Is there a free trial?',
    answer: 'Yes! We offer a 14-day fully featured free trial of our Pro tier. No credit card is required. You can see real optimization recommendations in your dashboard within 2 hours of connecting.',
    category: 'pricing'
  },
  {
    id: 'faq-3',
    question: 'Can ScaleFlow break my databases or cluster?',
    answer: 'No. By default, ScaleFlow runs in "Consultative" mode, providing recommendations that you approve manually. Once you trust our engine, you can toggle on "Auto-Optimize" with specific guardrails (e.g. max memory, specific off-peak hours) so we never disrupt operations.',
    category: 'product'
  }
];

export const INITIAL_RULES: AutomationRule[] = [
  {
    id: 'rule-1',
    name: 'Instant Welcome Response',
    trigger: 'New Lead Inbound',
    criteria: 'Lead Score >= 50',
    action: 'Draft welcome sequence & offer 14-day trial',
    description: 'When a lead submits a contact form, immediately draft an introductory email highlighting key benefits and offering a 14-day Pro trial.',
    enabled: true
  },
  {
    id: 'rule-2',
    name: 'Autopilot for Pro Tiers',
    trigger: 'Pricing Question Detected',
    criteria: 'Lead Score >= 75 AND Budget Verified',
    action: 'Auto-send Pricing Sheet & standard ROI PDF',
    description: 'If a high-quality lead asks for pricing, immediately draft a response matching their budget tier and attach the relevant ROI metrics.',
    enabled: true
  },
  {
    id: 'rule-3',
    name: 'Call-To-Action Schedule Goal',
    trigger: 'Technical Objection Cleared',
    criteria: 'Security/Integration questions answered',
    action: 'Propose Calendly link for solutions architect call',
    description: 'After the AI answers technical or compliance questions, guide the discussion towards scheduling a deep-dive call with a solutions engineer.',
    enabled: true
  }
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Marcus Vance',
    email: 'marcus.vance@fintechsolutions.com',
    company: 'FinTech Solutions',
    role: 'Chief Technology Officer',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    leadScore: 88,
    stage: 'new',
    value: 24000,
    source: 'G2 Crowd Review',
    phone: '+1 (555) 321-9876',
    country: 'United States',
    linkedin: 'linkedin.com/in/marcus-vance-fintech',
    autoPilot: false,
    notes: 'CTO looking to optimize database costs across 14 AWS Aurora PostgreSQL databases. Extremely sensitive about SOC2 compliance and latency.',
    profileType: 'Skeptical Enterprise CTO seeking deep security/compliance details',
    qualification: {
      budget: { status: 'passed', details: 'Verified $15k+ annual optimization budget' },
      timeline: { status: 'pending', details: 'Needs implementation by end of Q3' },
      authority: { status: 'passed', details: 'Holds full buying authority as CTO' },
      needsMatch: { status: 'passed', details: 'Aurora databases are fully supported' }
    },
    messages: [
      {
        id: 'm-1-1',
        sender: 'lead',
        text: "Hi there, I saw ScaleFlow on G2. We run several Aurora PostgreSQL clusters in production for our transactional ledger and our cloud bill is skyrocketing. However, as a fintech company, our regulatory requirements are strict. How do you handle data privacy? Do you copy or store any customer financial data in your optimization servers?",
        timestamp: "10:04 AM"
      },
      {
        id: 'm-1-2',
        sender: 'ai',
        text: "Hi Marcus, thank you for reaching out. Let me address your security concern directly: ScaleFlow is built specifically for secure, highly regulated environments like fintech. We do NOT store, copy, or read any transactional database content. Our agent operates strictly at the cloud resource metadata level (monitoring metrics like CPU peaks, disk queue lengths, and query execution times) using a restricted, read-only IAM role. We are fully SOC2 Type II Certified, and all configurations are AES-256 encrypted. To demonstrate, I can share our SOC2 compliance package and set up a sandbox with a consultative role. Would a 10-minute sync this Thursday at 11 AM EST work for you to review this?",
        timestamp: "10:06 AM",
        status: 'draft',
        reasoning: "Objection identified: Security & Data Privacy. Applied KB Article 'Security, Compliance' guidelines. Addressed zero-storage policy, SOC2 compliance, and immediately offered a 10-minute sync as per CTA Rule #3."
      }
    ]
  },
  {
    id: 'lead-2',
    name: 'Elena Rostova',
    email: 'elena@saasify.io',
    company: 'SaaSify Inc.',
    role: 'VP of Engineering',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    leadScore: 94,
    stage: 'contacted',
    value: 18000,
    source: 'LinkedIn Outbound',
    phone: '+44 20 7946 0192',
    country: 'United Kingdom',
    linkedin: 'linkedin.com/in/elena-rostova-saasify',
    autoPilot: true,
    notes: 'Rapidly growing SaaS platform. Experiencing CPU spikes and database throttling during peak hours. Needs auto-scaling optimization.',
    profileType: 'Busy VP of Engineering asking direct pricing and ROI questions',
    qualification: {
      budget: { status: 'passed', details: 'Qualified cloud spend of $40k/mo' },
      timeline: { status: 'passed', details: 'Looking for immediate trial connection' },
      authority: { status: 'passed', details: 'VP of Engineering, direct budget sign-off' },
      needsMatch: { status: 'passed', details: 'AWS ECS and RDS PostgreSQL alignment' }
    },
    messages: [
      {
        id: 'm-2-1',
        sender: 'ai',
        text: "Hi Elena, noticed SaaSify has been scaling rapidly! I wanted to check if database throttling during peak hours has been a bottleneck for your VP of Engineering team. ScaleFlow dynamically optimizes RDS cluster performance and slashes idle capacity by 40% with zero downtime. Would you be open to checking out a quick 1-minute sandbox demo?",
        timestamp: "Yesterday, 2:15 PM",
        status: 'sent'
      },
      {
        id: 'm-2-2',
        sender: 'lead',
        text: "Actually, yes. We have been getting CPU utilization warnings on our main databases every Monday morning. What is the pricing for this, and do you offer trial support? I don't have a lot of time to mess with complex setups.",
        timestamp: "Yesterday, 5:30 PM"
      },
      {
        id: 'm-2-3',
        sender: 'ai',
        text: "Hi Elena, thanks for the quick reply. Since you are running a high-growth platform, our Pro Tier ($899/month, optimizing up to $25k/mo cloud spend) is a perfect fit. It includes 24/7 priority support and proactive CPU spike throttling guardrails.\n\nTo make this as quick as possible: we offer a 14-day fully-featured Pro free trial (no card required) that connects in under 10 minutes via a secure AWS IAM role. You will see CPU optimization insights on your Monday morning peaks within 2 hours. Would you like me to send over the secure trial setup link?",
        timestamp: "Yesterday, 5:34 PM",
        status: 'sent',
        reasoning: "Answered pricing question directly using 'Pricing Tiers' KB (quoted Pro tier at $899/mo). Offered the 14-day Pro free trial from FAQ list. Addressed busy executive's limited-time constraint by emphasizing 10-minute setup."
      }
    ]
  },
  {
    id: 'lead-3',
    name: 'Siddharth Mehta',
    email: 'sid@growthspark.co',
    company: 'GrowthSpark',
    role: 'Founder & CEO',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    leadScore: 74,
    stage: 'qualified',
    value: 8500,
    source: 'Inbound Demo Form',
    phone: '+91 98200 12345',
    country: 'India',
    linkedin: 'linkedin.com/in/siddharth-growthspark',
    autoPilot: false,
    notes: 'Bootstrapped startup looking to extend runway by cutting cloud bill. High sensitivity to cost.',
    profileType: 'Budget-Conscious Startup Founder asking for custom discounts',
    qualification: {
      budget: { status: 'passed', details: 'Eligible for startup discount support' },
      timeline: { status: 'passed', details: 'Wants to launch database optimization this week' },
      authority: { status: 'passed', details: 'Founder, sole decision maker' },
      needsMatch: { status: 'passed', details: 'Basic AWS RDS MySQL clusters fully compatible' }
    },
    messages: [
      {
        id: 'm-3-1',
        sender: 'lead',
        text: "Hey, we are currently spending around $3,500/month on AWS databases and trying to cut costs to extend our runway. ScaleFlow sounds great, but $299/mo for the Starter package is quite steep for a tiny bootstrapped startup. Do you have any startup discount or cheaper plans for founders?",
        timestamp: "9:15 AM"
      },
      {
        id: 'm-3-2',
        sender: 'ai',
        text: "Hi Siddharth, totally respect the bootstrapping hustle. We love supporting early-stage startups! Based on our startup discount guidelines, since you are pre-series and focused on runway preservation, we can enroll you in our Startup Program. This grants you a 20% discount on ScaleFlow for the first 12 months, bringing the cost down to just $239/month. With a typical 30-40% reduction in your $3,500 AWS bill, you'll be saving around $1,050 to $1,400 monthly—netting over $800+ in pure monthly cash back to your runway.\n\nWould you like me to apply this discount code to your account and send a custom sign-up link?",
        timestamp: "9:20 AM",
        status: 'draft',
        reasoning: "Identified objection: Price sensitivity / startup budget. Applied 'Pricing Tiers & Discount Guidelines' KB (Startup discount 20%). Calculated clear, high-impact ROI ($1,000+ savings vs $239 cost) to address founder's focus on runway."
      }
    ]
  },
  {
    id: 'lead-4',
    name: 'Sarah Connor',
    email: 'sconnor@cyberdyne.org',
    company: 'Cyberdyne Systems',
    role: 'Director of IT',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    leadScore: 96,
    stage: 'meeting',
    value: 45000,
    source: 'Direct Email',
    phone: '+1 (555) 777-2029',
    country: 'United States',
    linkedin: 'linkedin.com/in/sarah-connor-cyberdyne',
    autoPilot: true,
    notes: 'Large enterprise with hybrid cloud workloads. Moving standard systems to Azure Cosmos DB and PostgreSQL. Highly interested in AI automation.',
    profileType: 'Interested Champion wanting to schedule a deep-dive call',
    qualification: {
      budget: { status: 'passed', details: 'Enterprise budget confirmed >$100k' },
      timeline: { status: 'passed', details: 'Evaluation starting immediately' },
      authority: { status: 'passed', details: 'Director of IT, key influencer' },
      needsMatch: { status: 'passed', details: 'Azure integration is in beta, but compatible' }
    },
    messages: [
      {
        id: 'm-4-1',
        sender: 'lead',
        text: "Our team has reviewed the docs. We want to test ScaleFlow on our hybrid Azure clusters. Since we are in compliance lock-down, is it possible to get a direct meeting with one of your Solutions Architects to review the architecture?",
        timestamp: "July 4, 3:00 PM"
      },
      {
        id: 'm-4-2',
        sender: 'ai',
        text: "Hi Sarah, absolutely. Given Cyberdyne's compliance requirements and hybrid Azure infrastructure, a direct call with our Principal Systems Architect is the best way to expedite this. I have coordinated with the team and reserved several slots. You can pick a convenient time here: [calendly.com/scaleflow-sarah]. Looking forward to getting you fully verified!",
        timestamp: "July 4, 3:12 PM",
        status: 'sent',
        reasoning: "Lead requested direct technical architect sync. Triggered CTA Schedule Goal rule. Provided booking link and confirmed alignment."
      }
    ]
  }
];
