/** Ordered resource IDs, from first reading to practice. These are study suggestions,
 * not provider admission requirements. Keep slugs stable for incoming links. */
export const learningPaths = [
  {
    slug: 'beginners',
    name: 'Finance for Beginners',
    preparation: 'No prior knowledge needed. Start with interest and cash flow, then read a balance sheet.',
    steps: ['khan-academy-finance', 'accounting-stuff-financial-statements', 'sebi-investor', 'zerodha-varsity'],
  },
  {
    slug: 'markets',
    name: 'Financial Markets',
    preparation: 'Start with the difference between shares and bonds. Try finding a company filing on the NSE.',
    steps: ['zerodha-varsity', 'yale-econ-252', 'nse-india', 'mit-15-401'],
  },
  {
    slug: 'valuation',
    name: 'Investment Banking and Valuation',
    preparation: 'Familiarity with income statements helps. Follow a deal from raising capital to valuing the business.',
    steps: ['pw-skills-ib-foundation', 'tony-bell-corporate-finance', 'damodaran-corporate-finance-online', 'damodaran-valuation-online'],
  },
  {
    slug: 'quant',
    name: 'Quantitative Finance',
    preparation: 'Review probability and linear algebra before the MIT lectures. Basic Python helps with the final step.',
    steps: ['socratica-quant-finance', 'mit-15-401', 'mit-18-s096', 'quantecon'],
  },
  {
    slug: 'research',
    name: 'Equity Research',
    preparation: 'Start with the three financial statements. Compare ratios for two companies before estimating their value.',
    steps: ['accounting-stuff-financial-statements', 'cfi-financial-analysis-fundamentals', 'screener-in', 'berkshire-letters', 'damodaran-valuation-online'],
  },
  {
    slug: 'policy',
    name: 'Economics and Monetary Policy',
    preparation: 'Review inflation and interest rates, then compare an RBI policy statement with the data behind it.',
    steps: ['yale-econ-252', 'rbi-publications', 'rbi-dbie', 'fred'],
  },
  {
    slug: 'fintech',
    name: 'Fintech',
    preparation: 'Learn how banks handle payments and credit before exploring new payment systems and digital assets.',
    steps: ['khan-academy-finance', 'mit-15-s08', 'mit-15-s12'],
  },
] as const;

export type LearningPath = (typeof learningPaths)[number];
