/* ─────────────────────────────────────────────────────────────────────
   Resources library — free finance learning material, curated by Amartya.

   To add an item:
   1. Append an object to `resourcesData` below. `id` must be unique,
      lowercase and hyphenated (e.g. 'amartya-valuation-playlist').
   2. Pick a `kind` (playlist | course | book | reading | tool) and a
      `level` (beginner | intermediate | advanced). The page groups items
      by kind automatically.
   3. Link only to a stable, official page (course home, playlist URL,
      publisher or author page). Keep `description` to one or two plain
      sentences.
   4. Optional cover image: save it as public/assets/resources/<id>.jpg
      (roughly 16:10, at least 800px wide) and set
        image: { src: '/assets/resources/<id>.jpg', alt: 'Short description' }
      Without an image the card shows the provider and an icon for the resource type.
   5. Set `featured: true` on two or three items to show them under
      "Start here".
   ───────────────────────────────────────────────────────────────────── */

export type ResourceKind = 'playlist' | 'course' | 'book' | 'reading' | 'tool';
export type ResourceLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Resource {
  id: string;
  title: string;
  provider: string;
  kind: ResourceKind;
  level: ResourceLevel;
  url: string;
  /** One or two plain sentences. */
  description: string;
  /** e.g. 'Valuation', 'Markets', 'Economics', 'Personal finance', 'Quant' */
  topics: string[];
  /** Books may be false (recommended reading you buy or borrow). */
  free: boolean;
  /** Cover image under /assets/resources/ — the owner adds these later. */
  image?: { src: string; alt: string };
  featured?: boolean;
}

export const resourcesData: Resource[] = [
  /* ── Playlists ─────────────────────────────────────────────────── */
  {
    id: 'khan-academy-finance',
    title: 'Finance and capital markets',
    provider: 'Khan Academy',
    kind: 'playlist',
    level: 'beginner',
    url: 'https://www.khanacademy.org/economics-finance-domain/core-finance',
    description:
      'Short video lessons on interest, balance sheets, stocks, bonds and other building blocks of finance.',
    topics: ['Foundations', 'Markets', 'Accounting'],
    free: true,
  },
  {
    id: 'damodaran-corporate-finance-online',
    title: 'Corporate Finance Online',
    provider: 'Aswath Damodaran',
    kind: 'playlist',
    level: 'intermediate',
    url: 'https://www.youtube.com/playlist?list=PLUkh9m2BorqnDenjSLZ2DHIXrdxoN4Bn_',
    description:
      'How companies choose projects, raise funds and decide when to pay dividends.',
    topics: ['Corporate finance'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/6oaw9U973s8/hqdefault.jpg',
      alt: 'Corporate Finance Online playlist cover',
    },
  },
  {
    id: 'damodaran-valuation-online',
    title: 'Valuation',
    provider: 'Aswath Damodaran',
    kind: 'playlist',
    level: 'intermediate',
    url: 'https://www.youtube.com/playlist?list=PLUkh9m2BorqnKWu0g5ZUps_CbQ-JGtbI9',
    description:
      'Estimate a company’s value using cash flow, expected growth and the cost of capital.',
    topics: ['Valuation'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/znmQ7oMiQrM/hqdefault.jpg',
      alt: 'Valuation playlist cover',
    },
  },
  {
    id: 'tony-bell-corporate-finance',
    title: "Tony Bell's Free Corporate Finance Playlist",
    provider: 'Tony Bell',
    kind: 'playlist',
    level: 'beginner',
    url: 'https://www.youtube.com/playlist?list=PLSlzC-HFo7w6YbU8G7jyUt6F_qjuCzfUK',
    description:
      'Introductory lessons on cash flows, tax rates, financial ratios and shareholder value.',
    topics: ['Corporate finance'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/n9AitYHbOY0/hqdefault.jpg',
      alt: "Tony Bell's Free Corporate Finance Playlist cover",
    },
  },
  {
    id: 'iitm-corporate-finance',
    title: 'Corporate Finance (Sep 2024)',
    provider: 'IIT Madras BS Degree Programme',
    kind: 'playlist',
    level: 'intermediate',
    url: 'https://www.youtube.com/playlist?list=PLZ2ps__7DhBYz9OvEn3Ld29sHzsMxPNvO',
    description:
      "Lecture videos from IIT Madras's BS degree corporate finance course, organised by week, starting with asset pricing, financial markets and structured finance.",
    topics: ['Corporate finance', 'Markets', 'India'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/rfphPT3bg3Y/hqdefault.jpg',
      alt: 'IIT Madras Corporate Finance playlist cover',
    },
  },
  {
    id: 'yale-econ-251-financial-theory',
    title: 'Financial Theory (ECON 251)',
    provider: 'Open Yale Courses',
    kind: 'playlist',
    level: 'advanced',
    url: 'https://www.youtube.com/playlist?list=PLEDC55106E0BA18FC',
    description:
      "John Geanakoplos teaches general equilibrium, present value, interest rates, risk and collateral.",
    topics: ['Quant', 'Economics'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/vTs2IQ8OefQ/hqdefault.jpg',
      alt: 'Financial Theory with John Geanakoplos playlist cover',
    },
  },
  {
    id: 'socratica-quant-finance',
    title: 'Quantitative Finance',
    provider: 'Socratica',
    kind: 'playlist',
    level: 'beginner',
    url: 'https://www.youtube.com/playlist?list=PLi01XoE8jYogSx77uul015dNBA5fn8sMT',
    description:
      'Short lessons on pricing options and measuring risk using the Greeks, spreads and implied volatility.',
    topics: ['Quant', 'Derivatives'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/VeCRV8MP7xA/hqdefault.jpg',
      alt: 'Socratica Quantitative Finance playlist cover',
    },
  },
  {
    id: 'pw-skills-ib-foundation',
    title: 'Investment Banking Foundation (Free Series)',
    provider: 'PW Skills',
    kind: 'playlist',
    level: 'beginner',
    url: 'https://www.youtube.com/playlist?list=PLT1bgPSfzwDiPxJ9BBfY3BoHlQLfvGW7H',
    description:
      'An introduction to Indian investment banking, capital markets and the steps in a deal.',
    topics: ['Investment banking', 'India'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/1UKQ1-9upmM/hqdefault.jpg',
      alt: 'Investment Banking Foundation playlist cover',
    },
  },
  {
    id: 'dheeraj-vaidya-ib-hindi',
    title: 'Investment Banking Free Course (Hindi)',
    provider: 'Dheeraj Vaidya',
    kind: 'playlist',
    level: 'beginner',
    url: 'https://www.youtube.com/playlist?list=PLNz-V8ZQGj1awPnpCugLXaQUszzWl2J-R',
    description:
      'A Hindi course covering equity research, capital raising, underwriting and the roles of buyers and sellers.',
    topics: ['Investment banking', 'India'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/25uOIk3tChs/hqdefault.jpg',
      alt: 'Investment Banking Free Course (Hindi) playlist cover',
    },
  },

  /* ── Courses ───────────────────────────────────────────────────── */
  {
    id: 'rareliquid-ib-recruiting-masterclass',
    title: 'The Ultimate Investment Banking Recruiting Masterclass',
    provider: 'rareliquid',
    kind: 'course',
    level: 'beginner',
    url: 'https://www.youtube.com/watch?v=wsXT7oe0YYM',
    description:
      'A video course on the investment banking recruitment process. Allow at least six hours for the full recording.',
    topics: ['Investment banking', 'Careers'],
    free: true,
    image: {
      src: 'https://i.ytimg.com/vi/wsXT7oe0YYM/hqdefault.jpg',
      alt: 'The Ultimate Investment Banking Recruiting Masterclass cover',
    },
  },
  {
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
  },
  {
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
  },
  {
    id: 'mit-18-s096',
    title: 'Topics in Mathematics with Applications in Finance (18.S096)',
    provider: 'MIT OpenCourseWare',
    kind: 'course',
    level: 'advanced',
    url: 'https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/',
    description:
      'Linear algebra, probability, stochastic processes and time series applied to finance, with lectures by MIT faculty and industry practitioners.',
    topics: ['Quant', 'Mathematics'],
    free: true,
    image: { src: "https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/bb7de7f57ac6a5938118fc237a68d2b7_18-s096f13.jpg", alt: "Topics in Mathematics with Applications in Finance (18.S096) cover" },
  },
  {
    id: 'quantecon',
    title: 'QuantEcon lectures',
    provider: 'QuantEcon',
    kind: 'course',
    level: 'advanced',
    url: 'https://quantecon.org/',
    description:
      'Open-source lecture series on quantitative economics and computational methods, written in Python and Julia.',
    topics: ['Quant', 'Economics', 'Programming'],
    free: true,
    image: { src: "https://assets.quantecon.org/img/qe-og-logo.png", alt: "QuantEcon lectures cover" },
  },

  {
    id: 'mit-15-s08',
    title: 'FinTech: Shaping the Financial World (15.S08)',
    provider: 'MIT OpenCourseWare',
    kind: 'course',
    level: 'intermediate',
    url: 'https://ocw.mit.edu/courses/15-s08-fintech-shaping-the-financial-world-spring-2020/',
    description:
      'Gary Gensler explores how banks and new entrants use technology in payments, lending, trading and insurance.',
    topics: ['Fintech', 'Digital payments'],
    free: true,
  },
  {
    id: 'mit-15-s12',
    title: 'Blockchain and Money (15.S12)',
    provider: 'MIT OpenCourseWare',
    kind: 'course',
    level: 'advanced',
    url: 'https://ocw.mit.edu/courses/15-s12-blockchain-and-money-fall-2018/',
    description:
      'Lectures and study questions on Bitcoin, distributed ledgers, smart contracts and their role in financial services.',
    topics: ['Fintech', 'Blockchain', 'Regulation'],
    free: true,
  },

  /* ── Reading ───────────────────────────────────────────────────── */
  {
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
  },
  {
    id: 'sebi-investor',
    title: 'Investor education',
    provider: 'SEBI',
    kind: 'reading',
    level: 'beginner',
    url: 'https://investor.sebi.gov.in/',
    description:
      "The market regulator's investor portal, with plain-language guides on securities markets, mutual funds and investor rights.",
    topics: ['Personal finance', 'Regulation', 'India'],
    free: true,
  },
  {
    id: 'investopedia',
    title: 'Investopedia',
    provider: 'Investopedia',
    kind: 'reading',
    level: 'beginner',
    url: 'https://www.investopedia.com/',
    description: 'A large dictionary and article library for looking up finance terms and concepts.',
    topics: ['Foundations', 'Markets'],
    free: true,
  },
  {
    id: 'rbi-publications',
    title: 'RBI reports and publications',
    provider: 'Reserve Bank of India',
    kind: 'reading',
    level: 'intermediate',
    url: 'https://www.rbi.org.in/',
    description:
      "India's central bank publishes its monetary policy statements, annual report and financial stability reports here.",
    topics: ['Economics', 'Monetary policy', 'India'],
    free: true,
  },
  {
    id: 'berkshire-letters',
    title: 'Berkshire Hathaway shareholder letters',
    provider: 'Berkshire Hathaway',
    kind: 'reading',
    level: 'intermediate',
    url: 'https://www.berkshirehathaway.com/letters/letters.html',
    description:
      "Warren Buffett's annual letters to shareholders since 1977, on capital allocation, insurance and long-term investing.",
    topics: ['Investing', 'Corporate finance'],
    free: true,
  },

  /* ── Tools ─────────────────────────────────────────────────────── */
  {
    id: 'screener-in',
    title: 'Screener.in',
    provider: 'Screener',
    kind: 'tool',
    level: 'beginner',
    url: 'https://www.screener.in/',
    description:
      'Financial statements, ratios and custom stock screens for listed Indian companies. The core features are free.',
    topics: ['Valuation', 'Data', 'India'],
    free: true,
  },
  {
    id: 'nse-india',
    title: 'NSE India',
    provider: 'National Stock Exchange',
    kind: 'tool',
    level: 'beginner',
    url: 'https://www.nseindia.com/',
    description: 'Official market data, indices, corporate filings and announcements from the exchange.',
    topics: ['Markets', 'Data', 'India'],
    free: true,
  },
  {
    id: 'fred',
    title: 'FRED',
    provider: 'Federal Reserve Bank of St. Louis',
    kind: 'tool',
    level: 'intermediate',
    url: 'https://fred.stlouisfed.org/',
    description:
      'Hundreds of thousands of economic time series, from interest rates to inflation, with charting and downloads.',
    topics: ['Economics', 'Data'],
    free: true,
  },
  {
    id: 'rbi-dbie',
    title: 'Database on Indian Economy',
    provider: 'Reserve Bank of India',
    kind: 'tool',
    level: 'intermediate',
    url: 'https://data.rbi.org.in/',
    description:
      "The RBI's data warehouse of Indian macroeconomic, banking and financial market statistics.",
    topics: ['Economics', 'Data', 'India'],
    free: true,
  },
  {
    id: "wharton-private-equity-course",
    title: "Wharton Course: Private Equity",
    provider: "Wharton School",
    kind: 'playlist',
    level: 'intermediate',
    url: "https://www.youtube.com/playlist?list=PL16CA1557F889CCEB",
    description: "Practitioners discuss due diligence, regional markets and the roles of limited and general partners.",
    topics: ["Private equity"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/C51On8YmGCw/hqdefault.jpg', alt: "Wharton Course: Private Equity playlist cover" },
  },
  {
    id: "rareliquid-private-equity",
    title: "Private Equity",
    provider: "rareliquid",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PL71QplJWp1Rrm0dkWjjIY2cf4jTYSU0t2",
    description: "Learn how private equity firms operate, model a leveraged buyout and recruit analysts.",
    topics: ["Private equity"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/nW1QpmvfCvw/hqdefault.jpg', alt: "Private Equity playlist cover" },
  },
  {
    id: "rareliquid-venture-capital",
    title: "Venture Capital",
    provider: "rareliquid",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PL71QplJWp1Rqd4YKsG2FLTxfJU2LIF5JC",
    description: "Compare the work of a venture capitalist with roles in private equity and hedge funds.",
    topics: ["Venture capital"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/l0FWgToYvN4/hqdefault.jpg', alt: "Venture Capital playlist cover" },
  },
  {
    id: "vernon-vc-strategy",
    title: "Venture Capital Strategy",
    provider: "Patrick Vernon",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PLe_7-8g2yhj2xrPH6a1daVTS0hwrf-mzF",
    description: "How venture capitalists raise money, choose investments and help companies grow.",
    topics: ["Venture capital"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/3fKSsovEJBE/hqdefault.jpg', alt: "Venture Capital Strategy playlist cover" },
  },
  {
    id: "khan-academy-venture-capital",
    title: "Venture Capital and Capital Markets",
    provider: "Khan Academy",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PLCADCB4565CFACEBF",
    description: "Follow a company from seed funding to an IPO and compare equity with debt.",
    topics: ["Venture capital","Markets"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/8OCjwBkMJ_E/hqdefault.jpg', alt: "Venture Capital and Capital Markets playlist cover" },
  },
  {
    id: "cfi-financial-analysis-fundamentals",
    title: "Financial Analysis Fundamentals",
    provider: "Corporate Finance Institute",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PLl3-0Xe_motSK7WZONwCm-hKhrrHLCAb0",
    description: "Learn to analyse income statements, balance sheets and cash flow statements.",
    topics: ["Accounting","Financial statements"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/-moKrFj534Y/hqdefault.jpg', alt: "Financial Analysis Fundamentals playlist cover" },
  },
  {
    id: "tony-bell-financial-accounting",
    title: "Tony Bell's Free Financial Accounting Playlist",
    provider: "Tony Bell",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PLSlzC-HFo7w5MA7vJy_m6T5ub_UvB2d10",
    description: "Work through the accounting equation, journal entries, adjustments and financial statements.",
    topics: ["Accounting"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/b_uxuN7swHU/hqdefault.jpg', alt: "Tony Bell's Free Financial Accounting playlist cover" },
  },
  {
    id: "accounting-stuff-financial-statements",
    title: "Your Guide to Financial Statements",
    provider: "Accounting Stuff",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PL5zKSeS09l32y2NCQD71JJ-0m9aLNGtgJ",
    description: "Connect the balance sheet, income statement and cash flow statement, then use them to calculate financial ratios.",
    topics: ["Accounting","Financial statements"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/Fi1wkUczuyk/hqdefault.jpg', alt: "Your Guide to Financial Statements playlist cover" },
  },
];
