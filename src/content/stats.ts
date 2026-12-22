export interface StatItem {
  id: string;
  numericValue: number;
  suffix?: string;
  label: string;
}

export interface StatsData {
  source: string;
  verified: boolean;
  items: StatItem[];
}

export const statsData: StatsData = {
  source: 'https://amartya.iitmbs.org/', // Key Stats. Same figures as the original bundled data.
  verified: false, // [TODO: owner to confirm stats before public launch]
  items: [
    {
      id: 'members',
      numericValue: 260,
      suffix: '+',
      label: 'Active members',
    },
    {
      id: 'cohorts',
      numericValue: 12,
      label: 'Bootcamp cohorts',
    },
    {
      id: 'case-studies',
      numericValue: 10,
      suffix: '+',
      label: 'Case studies completed',
    },
    {
      id: 'projects',
      numericValue: 85,
      suffix: '+',
      label: 'Student projects',
    },
  ],
};
