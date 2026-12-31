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
    bio: 'Ведущий эксперт по оценке жизнеспособности бизнеса и соответствия требованиям программ. Следит, чтобы концепции отвечали критериям «инновационности».',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Mohammad Bostanian',
    role: 'Technical Lead',
    bio: 'Руководит технической проверкой, разбором архитектуры продукта и анализом реализуемости R&D.',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Hadi Rad',
    core: true,
    role: 'Entrepreneurship Committee',
    bio: 'Помогает основателям с мышлением, лидерством и психологической устойчивостью, которые нужны для выхода на международный уровень.',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Erfan Nikbakht',
    role: 'Риски и инвестиции',
    bio: 'Специалист по снижению рисков и структурированию сделок в соответствии с требованиями инвесторов.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Yazdan Salehi',
    role: 'Business Development',
    bio: 'Выстраивает стратегии выхода на рынок и стратегические партнёрства для выхода на рынок Северной Америки.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Farjad',
    core: true,
    role: 'Product Strategy (CSO)',
    bio: 'Определяет дорожные карты продукта и согласует функции MVP с запросами рынка и потребностями пользователей.',
    image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Mohsen',
    core: true,
    role: 'Legal Advisor',
    bio: 'Обеспечивает корпоративное управление и соответствие регуляторным требованиям на всём этапе структурирования.',
    image: 'https://images.unsplash.com/photo-1558222218-b7b54eede3f3?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Mohammadreza',
    role: 'Financial Analyst',
    bio: 'Строит надёжные финансовые модели на 5 лет, прогнозы денежных потоков и оценки стоимости компании.',
    image: 'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?q=80&w=2080&auto=format&fit=crop'
  },
  {
    name: 'Mohammad Ali',
    core: true,
    role: 'Market Research',
    bio: 'Проводит глубокий анализ рынка (TAM/SAM/SOM) и аудит конкурентной среды.',
    image: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Pouria',
    role: 'Operations Manager',
    bio: 'Налаживает исполнение, управляет сроками и следит, чтобы этапы работы с клиентом проходили без сбоев.',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Iman',
    core: true,
    role: 'VC Relations',
    bio: 'Поддерживает отношения с венчурными фондами и группами бизнес-ангелов, чтобы организовывать знакомства.',
    image: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=1887&auto=format&fit=crop'
  },
  {
    name: 'Meysam',
    core: true,
    role: 'Scale-Up Mentor',
    bio: 'Консультирует стартапы, уже получающие выручку, по быстрому росту, масштабированию команд и привлечению клиентов за рубежом.',
    image: 'https://images.unsplash.com/photo-1463453091185-61582044d556?q=80&w=2070&auto=format&fit=crop'
  },
];
