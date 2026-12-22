export const kindLabels = {
  bootcamp: 'Bootcamp',
  workshop: 'Workshop',
  competition: 'Competition',
  'speaker-session': 'Speaker session',
  'case-study': 'Case study',
  orientation: 'Orientation',
} as const;

export const modeLabels = {
  online: 'Online',
  offline: 'In person',
  hybrid: 'Hybrid',
} as const;

export type EventKind = keyof typeof kindLabels;
export type EventStatus = 'upcoming' | 'live' | 'past';

export interface EventLink {
  label: string;
  url: string;
}

export interface EventBanner {
  src: string;
  alt: string;
  width: number;
  height: number;
  source?: string;
}

// Keep the original poster URL in admin data, social previews and source links.
// Only substitute the lossless web copy when rendering the known PNG.
export function posterSrc(src: string) {
  return src === '/assets/images/wfb_hero-section.png' ? '/assets/images/wfb_hero-section.webp' : src;
}

export interface EventSession {
  title: string;
  when: string;
  description: string;
  links: EventLink[];
}

interface EventDetails {
  id: string;
  slug: string;
  title: string;
  kind: EventKind;
  summary: string;
  mode?: keyof typeof modeLabels;
  venue?: string;
  collaborators?: string[];
  banner?: EventBanner;
  links: EventLink[]; // Recaps, recordings and resources. Registration is separate.
  featured?: boolean;
  speakers?: { name: string; role?: string }[];
  schedule?: EventSession[];
  highlights?: string;
  gallery?: (EventBanner & { source: string })[];
  testimonials?: { quote: string; credit: string; source: string }[];
}

// Unknown dates are only valid for documented past sessions. Never use an
// upload date as a substitute. Times, when provided, are local to India.
export type AmartyaEvent = EventDetails & (
  | {
      startDate: string; // YYYY-MM-DD
      endDate?: string;
      startTime?: string; // HH:mm
      endTime?: string;
      registrationUrl?: string;
      registrationCloses?: string; // ISO instant including timezone
    }
  | {
      archived: true;
      startDate?: undefined;
      endDate?: never;
      startTime?: never;
      endTime?: never;
      registrationUrl?: never;
      registrationCloses?: never;
    }
);

const winter = 'https://amartya-iitmbs.github.io/introductory-bootcamp/';
const bullRunOrientation = 'https://www.youtube.com/watch?v=Oi4lapFIoSU';
const week = (number: number, study: string, guide: string): EventLink[] => [
  { label: 'Lessons and videos', url: winter + 'weeks/week' + number + '.html' },
  { label: 'Case study (PDF)', url: winter + 'assets/case-studies/' + study + '.pdf' },
  { label: 'Study guide (PDF)', url: winter + 'assets/resources/' + guide + '.pdf' },
];

// The official programme archive marks this edition complete. Dates in the
// schedule below are assessment windows, not estimates of lecture dates.
// https://amartya.iitmbs.org/pages/events.html corroborates dates and mode.
// The live client needs the labels above, but gets its records from the API.
export const eventsData = /* @__PURE__ */ ((): AmartyaEvent[] => [
  {
    id: 'wfb-26',
    slug: 'winter-finance-bootcamp-2026',
    title: 'Winter Finance Bootcamp',
    kind: 'bootcamp',
    summary: 'Five weeks of online lessons and case studies took students from the basics of finance to building their own financial models.',
    startDate: '2026-01-02',
    endDate: '2026-02-05',
    mode: 'online',
    banner: {
      src: '/assets/images/wfb_hero-section.png',
      alt: 'Amartya’s Winter Finance Bootcamp 2026 programme banner',
      width: 1940,
      height: 908,
      source: winter + 'index.html',
    },
    links: [
      { label: 'View schedule', url: winter + 'index.html' },
      { label: 'Case study calendar', url: winter + 'assessments.html' },
      { label: 'Quiz schedule', url: winter + 'quizzes.html' },
    ],
    highlights: 'The programme covered over 20 topics. Each week paired a case study with readings and videos. Four quizzes and a final project gave students a chance to apply what they learned.',
    schedule: [
      {
        title: 'Financial systems',
        when: 'Week 1 · Case study 3–4 Jan',
        description: 'Learn how financial institutions work together and trace the effects of Black Monday, the stock market crash of 1987.',
        links: [
          ...week(1, 'week1-case-study', 'intro-to-finance'),
          { label: 'Financial systems (PDF)', url: winter + 'assets/resources/financial_systems.pdf' },
        ],
      },
      {
        title: 'The time value of money',
        when: 'Week 2 · Case study 10–11 Jan · Quiz 11–12 Jan',
        description: 'Compare cash flows over time, calculate compound returns and examine how investors valued technology companies before the dot-com crash.',
        links: week(2, 'week2-case-study', 'time-value-of-money'),
      },
      {
        title: 'Equity markets',
        when: 'Week 3 · Case study 17–18 Jan · Quiz 18–19 Jan',
        description: 'Follow a trade through the stock market, identify who takes part and study how Zomato’s business model relates to its market performance.',
        links: week(3, 'week3_mini_case_study_zomato', 'financial_markets'),
      },
      {
        title: 'Commodities and currencies',
        when: 'Week 4 · Case study 24–25 Jan · Quiz 25–26 Jan',
        description: 'Explore derivatives and currency markets, compare gold-backed money with fiat money and assess the effects of economic liberalisation.',
        links: week(4, 'week4-case-study-liberalisation', 'commodities-and-currencies'),
      },
      {
        title: 'Business models and fintech',
        when: 'Week 5 · Case study 31 Jan–1 Feb · Quiz 1–2 Feb',
        description: 'Examine how fintech firms earn revenue, investigate UPI and practise modelling in a spreadsheet. An optional exercise uses Python.',
        links: [
          ...week(5, 'week5-case-study', 'fintech-and-strategies'),
          { label: 'Practical exercises', url: winter + 'weeks/week5.html#bonus-activities' },
        ],
      },
      {
        title: 'Capstone project',
        when: 'Submission window · 1–8 Feb',
        description: 'Students chose one of two finance problems and presented their analysis in a 10–25 page report or presentation. Submissions closed three days after teaching ended.',
        links: [
          { label: 'Project brief (PDF)', url: winter + 'assets/resources/capstone_project.pdf' },
          { label: 'Project guidelines', url: winter + 'capstone.html' },
        ],
      },
    ],
  },
  {
    // Paradox's public orientation credits Amartya at 3:50 and shows the
    // official timetable at 13:07. The trading round ended before results day.
    // The Saavan listing also names this as an online forex competition.
    // https://in.linkedin.com/company/saranda-house
    id: 'bull-run-saavan-26',
    slug: 'bull-run-saavan-2026',
    title: 'Bull Run: The Virtual Trading Challenge',
    kind: 'competition',
    featured: true,
    startDate: '2026-09-22',
    endDate: '2026-09-27',
    mode: 'online',
    venue: 'Unstop and MetaTrader 5',
    summary: 'Amartya organised Bull Run for Saavan 2026, the online edition of Paradox at IIT Madras. Students took a qualifying quiz and traded currency pairs with virtual funds.',
    highlights: 'The scoring rewarded consistent trading as well as overall profit. Each qualifier managed a demo account through two days of currency market movements.',
    links: [
      { label: 'Watch orientation', url: bullRunOrientation },
      { label: 'View official timetable', url: bullRunOrientation + '&t=787s' },
    ],
    schedule: [
      {
        title: 'Orientation and qualifying quiz',
        when: '22–23 Sep',
        description: 'The individual quiz on Unstop covered foreign exchange, MetaTrader 5, risk management and competition rules. Students had 20 minutes to answer 20 questions.',
        links: [{ label: 'Quiz format', url: bullRunOrientation + '&t=1457s' }],
      },
      {
        title: 'Virtual trading',
        when: '24–26 Sep',
        description: 'Qualifiers used demo accounts on MetaTrader 5. Trading opened at midnight on 24 September and closed at 2:30 am IST on 26 September.',
        links: [{ label: 'Trading window', url: bullRunOrientation + '&t=2600s' }],
      },
      {
        title: 'Scoring and results',
        when: '26–27 Sep',
        description: 'The schedule reserved 26 September for reviewing trading reports and 27 September for finalist verification and the closing ceremony.',
        links: [{ label: 'How entries were assessed', url: bullRunOrientation + '&t=2850s' }],
      },
    ],
  },
])();

// Historical material is kept separate from the database seed, whose schema
// requires dates and mode. These are recordings or recaps of completed events.
// https://sites.google.com/ds.study.iitm.ac.in/wayanad-house/clubs/amartya-archives
// confirms the club's history and embeds the orientation and Abhishek Kar talk.
export const recordedEvents: AmartyaEvent[] = [
  // Dates and topics from the original posters. The society confirmed that
  // these three events took place. Omit private meeting links and QR codes.
  {
    id: 'ig-Dg-z3u2Rzvd',
    slug: 'introduction-to-algorithmic-trading-2026',
    title: 'Introduction to Algorithmic Trading',
    kind: 'speaker-session',
    startDate: '2026-12-16',
    startTime: '20:30',
    mode: 'online',
    summary: 'Vanshaj Jagatramka walked students through the steps from reading an order book to writing a trading algorithm in Python.',
    speakers: [{ name: 'Vanshaj Jagatramka', role: 'Arbitrage trader, quantitative developer and former WorldQuant researcher' }],
    highlights: 'How does a trading rule become an order? The session covered market data, broker APIs, arbitrage and the risks of automated execution.',
    links: [{ label: 'View on Instagram', url: 'https://www.instagram.com/amartya_iitmbs/p/Dg-z3u2Rzvd/' }],
  },
  {
    id: 'ig-DfFFs95vVJ5',
    slug: 'pocket-money-to-portfolio-2026',
    title: 'Pocket Money to Portfolio',
    kind: 'speaker-session',
    startDate: '2026-10-30',
    startTime: '21:00',
    summary: 'Sreekanth Aluru used the everyday decisions students make with pocket money to explain budgeting, inflation and emergency savings.',
    speakers: [{ name: 'Sreekanth Aluru', role: 'Chartered accountant and strategy consultant' }],
    highlights: 'Students explored how systematic investment plans work, why investors diversify and which mistakes to watch for when starting out.',
    links: [{ label: 'View on Instagram', url: 'https://www.instagram.com/amartya_iitmbs/p/DfFFs95vVJ5/' }],
  },
  {
    id: 'ig-DeO4SicD2yn',
    slug: 'amartya-society-orientation-2026',
    title: 'Amartya Society Orientation 2026',
    kind: 'orientation',
    startDate: '2026-10-10',
    startTime: '20:00',
    mode: 'online',
    summary: 'Amartya introduced the year’s plans and gave newcomers a primer on financial markets and careers in finance.',
    highlights: 'An open Q&A gave students a chance to ask about membership, workshops, peer learning and trading challenges.',
    links: [{ label: 'View on Instagram', url: 'https://www.instagram.com/amartya_iitmbs/p/DeO4SicD2yn/' }],
  },
  {
    id: 'club-orientation-23',
    slug: 'amartya-club-orientation-2023',
    title: 'Amartya Club Orientation',
    kind: 'orientation',
    startDate: '2023-11-03', // Stated in the recording description.
    summary: 'Before Amartya became a society, the finance club introduced its plans for bringing IIT Madras BS students together to study finance.',
    links: [{ label: 'Watch recording', url: 'https://www.youtube.com/watch?v=7diWB1sENGQ' }],
  },
  {
    // The organiser's first-person recap confirms the event, but only
    // specifies late September. No inferred year or public profile link.
    // https://in.linkedin.com/in/mallireddy-karthik-reddy
    id: 'club-bankruptcy',
    slug: 'lessons-from-corporate-failures',
    title: 'Analyzing Bankrupt Companies: Lessons from Corporate Failures',
    kind: 'case-study',
    archived: true,
    summary: 'Amartya members discussed what the failure of a company can teach us about bankruptcy.',
    links: [],
  },
  {
    id: 'club-kar',
    slug: 'stock-market-trading-abhishek-kar',
    title: 'Fundamentals of Stock Market & Trading',
    kind: 'speaker-session',
    archived: true,
    mode: 'online',
    summary: 'In Amartya Club’s first guest session, Abhishek Kar introduced students to how stocks trade and how the stock market works.',
    speakers: [{ name: 'Abhishek Kar' }],
    links: [
      { label: 'Watch recording', url: 'https://www.youtube.com/watch?v=jN2HnfhkPEI' },
      { label: 'Wayanad House recording', url: 'https://www.youtube.com/watch?v=ElVBtxS76Lw' },
    ],
  },
  {
    id: 'club-sadagopan',
    slug: 'financial-foundation-suresh-sadagopan',
    title: 'Financial Foundation Needed to Build Wealth',
    kind: 'speaker-session',
    archived: true,
    mode: 'online',
    summary: 'Suresh Sadagopan spoke to Amartya Club about the role of financial planning in building wealth over time.',
    speakers: [{ name: 'Suresh Sadagopan', role: 'Financial planner, author and founder of Ladder7' }],
    links: [{ label: 'Watch recording', url: 'https://www.youtube.com/watch?v=Pu0LNdAs-K8' }],
  },
  {
    // Society recap republished at https://in.linkedin.com/in/sohan-kambale
    id: 'qa-rangappa',
    slug: 'karthik-rangappa-qa',
    title: 'Q&A with Karthik Rangappa',
    kind: 'speaker-session',
    startDate: '2024-12-06',
    startTime: '16:00',
    mode: 'online',
    venue: 'Google Meet',
    collaborators: ['Zerodha Varsity'],
    summary: 'Students asked Karthik Rangappa about the basics of investing, his path into financial education and how to start a career in finance.',
    speakers: [{ name: 'Karthik Rangappa', role: 'Finance educator at Zerodha' }],
    links: [{ label: 'View on Instagram', url: 'https://www.instagram.com/amartya_iitmbs/p/DDLyGwdvRnP/' }],
  },
];
