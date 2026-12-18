// ============================================================================
// content/mentorship-en.ts
// The English /mentorship roster, as the live page has shown it. Moved here
// from app/[locale]/(public)/mentorship/page.tsx unchanged, so the live page
// and its website v2 template (components/silk-road/company-en/SrMentorshipEn)
// read one list. The image URLs are the live page's stock portraits; the v2
// template does not show them (no invented photos of named people).
// ============================================================================
/**
 * `core`: also in the core team (content/team.ts). The others are the wider
 * network: specialists who join case by case and are not permanent staff
 * (Farjad, 17 Dec 2026). The v2 page shows the core team from content/team.ts
 * and lists only the network here.
 */
export type MentorshipMember = { name: string; role: string; bio: string; image: string; core?: true };

export const MENTORSHIP_TEAM_EN: MentorshipMember[] = [
  {
    name: 'Arash Raeitian',
    role: 'Startup Evaluation',
    bio: 'Lead assessor for business viability and program eligibility. Ensures concepts meet the "Innovation" criteria.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Mohammad Bostanian',
    role: 'Technical Lead',
    bio: 'Oversees technical due diligence, product architecture reviews, and R&D feasibility analysis.',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Hadi Rad',
    core: true,
    role: 'Entrepreneurship Committee',
    bio: 'Guiding founders on mindset, leadership, and the psychological resilience required for global expansion.',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Erfan Nikbakht',
    role: 'Risk & Investment',
    bio: 'Specialist in risk mitigation strategies and structuring deals to meet investor compliance standards.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Yazdan Salehi',
    role: 'Business Development',
    bio: 'Architecting go-to-market strategies and strategic partnerships for North American market entry.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Farjad',
    core: true,
    role: 'Product Strategy (CSO)',
    bio: 'Defining product roadmaps and aligning MVP features with market demands and user needs.',
    image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Mohsen',
    core: true,
    role: 'Legal Advisor',
    bio: 'Ensuring corporate governance and regulatory compliance throughout the structuring process.',
    image: 'https://images.unsplash.com/photo-1558222218-b7b54eede3f3?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Mohammadreza',
    role: 'Financial Analyst',
    bio: 'Building robust 5-year financial models, cash flow projections, and valuation assessments.',
    image: 'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?q=80&w=2080&auto=format&fit=crop'
  },
  {
    name: 'Mohammad Ali',
    core: true,
    role: 'Market Research',
    bio: 'Conducting deep-dive market analysis (TAM/SAM/SOM) and competitive landscape auditing.',
    image: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Pouria',
    role: 'Operations Manager',
    bio: 'Streamlining execution, timeline management, and ensuring seamless delivery of client milestones.',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Iman',
    core: true,
    role: 'VC Relations',
    bio: 'Managing relationships with Venture Capital firms and Angel Groups to facilitate introductions.',
    image: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Meysam',
    core: true,
    role: 'Scale-Up Mentor',
    bio: 'Advising post-revenue startups on growth hacking, scaling teams, and international acquisition.',
    image: 'https://images.unsplash.com/photo-1463453091185-61582044d556?q=80&w=2070&auto=format&fit=crop'
  },
];
