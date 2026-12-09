// Real AlphaISolutions content (approved copy carried over from the SPA redesign branch).
// Nothing here is invented: product names/descriptions, service pillars, clients and team come from the repo.
// `preview` is intentionally null for every product — no approved screenshots/videos exist yet.
// When assets are supplied, set e.g. preview: { image: '/projects/alpha-ai-bot.webp' } and the
// 3D panels + cards will switch to them automatically (no other code change needed).

const publicAsset = (path) => `${process.env.PUBLIC_URL || ''}${path}`

export const products = [
  {
    id: 'alpha-ai-bot', code: 'AI', name: 'Alpha AI BOT', category: 'Enterprise conversational AI',
    headline: 'A governed AI assistant connecting knowledge, workflows and service channels.',
    detail: 'Trusted answers grounded in approved knowledge, secure workflow actions, multilingual conversations, human handoff and interaction analytics.',
    tags: ['Multilingual', 'Knowledge AI', 'Workflow actions', 'Human handoff', 'Analytics'],
    logo: null, preview: null, href: '/capabilities/trending/ai-integration',
  },
  {
    id: 'mumtalikati', code: 'MU', name: 'Mumtalikati', category: 'Property technology',
    headline: 'Property operations—from occupancy to service delivery.',
    detail: 'A connected property-management and tenant-experience platform with optional managed services.',
    tags: ['PMS', 'Tenant app', 'Maintenance', 'Managed services'],
    logo: publicAsset('/logos/mumtalikati.avif'), preview: null, href: '/contactus',
  },
  {
    id: 'investi', code: 'IN', name: 'Investi', category: 'Digital investments',
    headline: 'Accessible investing for individuals and workforces.',
    detail: 'Risk-led investment journeys, employee savings, multi-fund portfolios and broader financial participation.',
    tags: ['Investing', 'Risk profiling', 'Employee savings'],
    logo: null, preview: null, href: '/contactus',
  },
  {
    id: 'ibiz', code: 'IB', name: 'iBiz', category: 'Enterprise operations',
    headline: 'A modular operating system for growing businesses.',
    detail: 'Integrated accounting, HR, inventory, sales, commerce and workflow capabilities.',
    tags: ['ERP', 'Finance', 'HR', 'Commerce'],
    logo: null, preview: null, href: '/contactus',
  },
  {
    id: 'isolvency', code: 'IS', name: 'iSolvency', category: 'RegTech',
    headline: 'Solvency reporting with less manual effort and more control.',
    detail: 'Automation for insurance solvency calculations, governance, reporting and regulatory readiness.',
    tags: ['Insurance', 'Solvency', 'Automation'],
    logo: null, preview: null, href: '/contactus',
  },
]

// Internal links point at routes that already exist in App.js.
export const services = [
  { no: '01', label: 'Artificial intelligence', title: 'AI that moves from pilot to performance.', copy: 'We identify high-value use cases, design responsible AI systems and embed intelligence into real workflows.', items: ['AI strategy & use-case portfolio', 'Conversational AI & automation', 'Decision support & responsible AI'], href: '/capabilities/trending/ai-integration' },
  { no: '02', label: 'Fintech', title: 'Digital finance, designed around trust.', copy: 'We connect product vision with regulated delivery across payments, lending, investments and open banking.', items: ['Digital wallets, payments & loyalty', 'Lending, BNPL & investments', 'Core integrations & ecosystems'], href: '/industries/banking-finance' },
  { no: '03', label: 'Consulting', title: 'Strategy with delivery built in.', copy: 'We turn complex opportunities into investable plans, operating models and execution-ready roadmaps.', items: ['Business models & feasibility', 'Technology and product strategy', 'Governance, risk & transformation PMO'], href: '/consultancy' },
  { no: '04', label: 'Digital transformation', title: 'Modern platforms for essential operations.', copy: 'We redesign journeys and build secure web, mobile, cloud and enterprise platforms.', items: ['Experience & service design', 'Cloud-native engineering', 'ERP, workflow & modernization'], href: '/services/product-engineering/digital-transformation' },
]

export const clients = [
  ['Al Madina TakaFull', publicAsset('/logos/al-madina.png')],
  ['Bank Nizwa', publicAsset('/logos/bank-nizwar.svg')],
  ['Golden Group Holding', publicAsset('/logos/golden_group.png')],
  ['Pakistan School', publicAsset('/logos/pakistan-schools.png')],
  ['Taameer Investment', publicAsset('/logos/taameer-investment1.png')],
  ['Takaful Oman Insurance', publicAsset('/logos/takaful-logo.png')],
  ['Mumtalikati', publicAsset('/logos/mumtalikati.avif')],
  ['Investi', publicAsset('/logos/Investi.png')], // fixes the broken /logos/Investi.png reference from the SPA branch
  ['Khudi', publicAsset('/logos/khudi.png')],
  ['Oman Arab Bank', publicAsset('/logos/logo_omanBank.png')],
  ['Redwoods', publicAsset('/logos/logo-redwoods.png')],
  ['Golden Agriculture Company', publicAsset('/logos/logoo-golden.png')],
  ['PMC Oman', publicAsset('/logos/pmclogo.png')],
  ['Burooj Group', publicAsset('/logos/logo-burooj.png')],
].map(([name, logo]) => ({ name, logo }))

// href only where a matching route exists today.
export const sectors = [
  { name: 'Financial services', href: '/industries/banking-finance' },
  { name: 'Government & public sector' },
  { name: 'Insurance' },
  { name: 'Real estate' },
  { name: 'Healthcare', href: '/industries/healthcare' },
  { name: 'Mobility' },
]

export const model = [
  ['01', 'Frame'], ['02', 'Design'], ['03', 'Build'], ['04', 'Scale'],
]

export const team = [
  { name: 'Sheikh Harith Al Ghazali', role: 'Chairman', image: publicAsset('/img/team/sheikh.webp') },
  { name: 'Faheem Aslam', role: 'CEO', image: publicAsset('/img/team/faheem.webp') },
  { name: 'Usman Mahmud', role: 'Director Consulting', image: publicAsset('/img/team/usman.webp') },
  { name: 'Adil Zaheer', role: 'CTO', image: publicAsset('/img/team/adil.webp') },
]

export const insights = [
  ['AI & GOVERNANCE', 'From AI enthusiasm to an investable use-case portfolio'],
  ['FINTECH STRATEGY', 'Why ecosystem design matters more than a feature list'],
  ['BOARD PERSPECTIVE', 'Five questions that expose a fragile transformation case'],
]

export const BRAND = { red: '#bf2025', ink: '#0a0a0a', grey: '#2d2d2d' }
