import {
  ArrowLeftRight,
  Building2,
  ChartCandlestick,
  ChartColumnIncreasing,
  ChartPie,
  IndianRupee,
  Landmark,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { AmartyaEvent, EventKind } from '@/content/events';

const bySubject: [RegExp, LucideIcon][] = [
  [/\bbull\b|virtual trading/i, TrendingUp],
  [/currenc|forex/i, ArrowLeftRight],
  [/algorithm|quant|option|derivative|technical/i, ChartCandlestick],
  [/bankrupt|fail|crisis|fraud/i, TrendingDown],
  [/portfolio|allocation|mutual fund/i, ChartPie],
  [/wealth|saving|budget|planning|tax|insurance/i, PiggyBank],
  [/stock|equit|market|trading/i, ChartColumnIncreasing],
];

const byKind: Record<EventKind, LucideIcon> = {
  bootcamp: ChartColumnIncreasing,
  workshop: ChartCandlestick,
  competition: TrendingUp,
  'speaker-session': IndianRupee,
  'case-study': Building2,
  orientation: Landmark,
};

/** An icon for the event's subject, or for its format, so new events need no setup. */
export function eventIcon(event: Pick<AmartyaEvent, 'title' | 'kind'>): LucideIcon {
  return bySubject.find(([subject]) => subject.test(event.title))?.[1] ?? byKind[event.kind];
}
