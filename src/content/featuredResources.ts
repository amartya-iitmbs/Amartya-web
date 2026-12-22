import type { Resource } from './resources.ts';

// Shared with the full library so the home page only ships its three picks.
export const yaleMarkets: Resource = {
  id: 'yale-econ-252',
  title: 'Financial Markets (ECON 252)',
  provider: 'Open Yale Courses',
  kind: 'course',
  level: 'beginner',
  url: 'https://oyc.yale.edu/economics/econ-252',
  description:
    "Robert Shiller's 2011 Yale course on how financial institutions and markets work, with full lecture videos and transcripts.",
  topics: ['Markets', 'Economics', 'Behavioural finance'],
  free: true,
  featured: true,
};

export const mitFinanceTheory: Resource = {
  id: 'mit-15-401',
  title: 'Finance Theory I (15.401)',
  provider: 'MIT OpenCourseWare',
  kind: 'course',
  level: 'intermediate',
  url: 'https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/',
  description:
    "Andrew Lo's introduction to present value, fixed income, equities, risk and portfolio choice, with video lectures and slides.",
  topics: ['Valuation', 'Portfolio theory', 'Fixed income'],
  free: true,
  featured: true,
  image: { src: "https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/5ec2e66e89b03d5c5c7806672a26167e_15-401f08.jpg", alt: "Finance Theory I (15.401) cover" },
};

export const zerodhaVarsity: Resource = {
  id: 'zerodha-varsity',
  title: 'Zerodha Varsity',
  provider: 'Zerodha',
  kind: 'reading',
  level: 'beginner',
  url: 'https://zerodha.com/varsity/',
  description:
    'Free modules on Indian stock markets, from the basics through fundamental and technical analysis, derivatives and personal finance.',
  topics: ['Markets', 'Personal finance', 'India'],
  free: true,
  featured: true,
  image: { src: "https://zerodha.com/varsity/wp-content/uploads/2021/02/varsity_og.png", alt: "Zerodha Varsity cover" },
};

export const featuredResources = [yaleMarkets, mitFinanceTheory, zerodhaVarsity];
