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
      Without an image the card shows a placeholder with the provider's
      initial.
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
      'The online version of his NYU Stern corporate finance class: a setup video and 36 short sessions on investment, financing and dividend decisions.',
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
      'A 25-session online valuation class, building from the risk-free rate, equity risk premiums and betas to cash flows and growth.',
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
      'About 70 short lessons from an introductory corporate finance course, starting with cash flows, tax rates, ratios and shareholder value.',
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
      "John Geanakoplos's 26-lecture Yale course on general equilibrium, present value, interest rates, risk and collateral, from Yale's official channel.",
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
      'Fourteen short lessons on risk, stock options, the Greeks, spreads and implied volatility, aimed at aspiring quants.',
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
      'Fifteen introductory classes on what investment banks do, the Indian landscape, capital markets and core deal functions.',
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
      'A 14-part Hindi course by a former J.P. Morgan analyst on investment banks, equity research, buy side versus sell side, capital raising and underwriting.',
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
      'A single 6+ hour free video course on the investment banking recruiting process, from a former J.P. Morgan analyst.',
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

  /* ── Books ─────────────────────────────────────────────────────── */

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
    description: "Six lecture-length talks from Wharton's official channel, in which practitioners discuss limited and general partner perspectives, due diligence and regional private equity markets.",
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
    description: "A 32-video series that opens with a beginner’s guide to private equity and goes on to leveraged buyout modelling, day-to-day work and recruiting.",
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
    description: "Six videos that start with a day in the life of a venture capital investor and compare VC with private equity, hedge funds and other buy-side roles.",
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
    description: "Short lessons by UNC Kenan-Flagler's Patrick Vernon on how venture capitalists think: what VC is, and a VC's three jobs of fundraising, investing and growing companies.",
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
    description: "Nine short videos that follow a company from its first raise through seed and Series B rounds to an IPO, then compare equity and debt.",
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
    description: "CFI's free eight-part course, about two hours in total, on analysing income statements, balance sheets and cash flow statements.",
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
    description: "A 54-lesson introductory financial accounting course covering the accounting equation, journal entries, adjusting entries and the financial statements.",
    topics: ["Accounting"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/b_uxuN7swHU/hqdefault.jpg', alt: "Tony Bell's Free Financial Accounting Playlist playlist cover" },
  },
  {
    id: "accounting-stuff-financial-statements",
    title: "Your Guide to Financial Statements",
    provider: "Accounting Stuff",
    kind: 'playlist',
    level: 'beginner',
    url: "https://www.youtube.com/playlist?list=PL5zKSeS09l32y2NCQD71JJ-0m9aLNGtgJ",
    description: "An 11-video mini-series on the balance sheet, income statement and cash flow statement, ending with financial ratios.",
    topics: ["Accounting","Financial statements"],
    free: true,
    image: { src: 'https://i.ytimg.com/vi/Fi1wkUczuyk/hqdefault.jpg', alt: "Your Guide to Financial Statements playlist cover" },
  },
];
