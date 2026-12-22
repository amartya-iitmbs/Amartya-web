import { BookOpenText, ChartCandlestick, ChartPie, Landmark, QrCode, Sigma, type LucideIcon } from 'lucide-react';
import type { LearningPath } from './learningPaths';

export interface Domain {
  slug: string;
  name: string;
  emphasis: string;
  line: string;
  tags: string[];
  path: LearningPath['slug'];
  Icon: LucideIcon;
}

// Study areas from the original redesign. The official site describes the
// activities but does not confirm the current names of organisational wings.
// Confirm the relationship to Corporate & Investment before changing these.
export const domains: Domain[] = [
  {
    slug: 'markets',
    name: 'Financial Markets',
    emphasis: 'Markets',
    line: 'How do markets set prices? Follow a company announcement and compare the response in its shares and bonds.',
    tags: ['Equities', 'Derivatives', 'Market structure'],
    path: 'markets',
    Icon: ChartCandlestick,
  },
  {
    slug: 'portfolio',
    name: 'Investment & Portfolio Management',
    emphasis: 'Portfolio',
    line: 'Build a model portfolio and see how changing the mix of shares and bonds affects risk and return.',
    tags: ['Asset allocation', 'Valuation', 'Risk'],
    path: 'valuation',
    Icon: ChartPie,
  },
  {
    slug: 'quant',
    name: 'Quantitative Finance',
    emphasis: 'Quantitative',
    line: 'Use probability and code to model asset prices. Test your assumptions against historical market data.',
    tags: ['Options pricing', 'Algorithms', 'Statistics'],
    path: 'quant',
    Icon: Sigma,
  },
  {
    slug: 'research',
    name: 'Financial Research',
    emphasis: 'Research',
    line: 'Compare annual reports from two companies in the same industry. Use cash flow and earnings to support your analysis.',
    tags: ['Equity research', 'Modelling', 'Sector studies'],
    path: 'research',
    Icon: BookOpenText,
  },
  {
    slug: 'fintech',
    name: 'FinTech & Innovation',
    emphasis: 'Innovation',
    line: 'Trace a digital payment from customer to merchant and explore how technology changes lending and banking.',
    tags: ['Digital payments', 'Blockchain', 'AI in finance'],
    path: 'fintech',
    Icon: QrCode,
  },
  {
    slug: 'policy',
    name: 'Economics & Policy',
    emphasis: 'Policy',
    line: 'Read a Reserve Bank of India rate decision alongside inflation data. Consider what it means for borrowers and savers.',
    tags: ['Monetary policy', 'Union Budget', 'Inflation'],
    path: 'policy',
    Icon: Landmark,
  },
];
