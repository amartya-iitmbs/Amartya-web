import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');
const dbPath = path.join(dataDir, 'society.db');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

console.log(`Connecting to SQLite database at: ${dbPath}`);
const db = new DatabaseSync(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    description TEXT NOT NULL,
    url TEXT NOT NULL,
    is_external INTEGER NOT NULL DEFAULT 1,
    is_pending INTEGER NOT NULL DEFAULT 0,
    group_name TEXT NOT NULL DEFAULT 'quick',
    category TEXT,
    domain TEXT,
    badge TEXT,
    highlights TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS articles (
    slug TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    author TEXT NOT NULL,
    published_at TEXT NOT NULL,
    platform TEXT NOT NULL,
    url TEXT NOT NULL,
    thumbnail TEXT,
    tags TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS resources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    type TEXT NOT NULL,
    url TEXT NOT NULL,
    level TEXT NOT NULL,
    source TEXT DEFAULT 'external',
    updated_at TEXT,
    tags TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log('Tables initialized: links, articles, resources.');

// Seed initial quick links
const quickLinksSeed = [
  {
    id: 'email',
    label: 'Email us',
    description: 'Direct inquiries, collaborations, and partnerships',
    url: 'mailto:amartyafinance@study.iitm.ac.in',
    is_external: 0,
    is_pending: 0,
    group_name: 'quick',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    description: 'Visual updates, event announcements, and society life',
    url: 'https://www.instagram.com/amartya_iitmbs',
    is_external: 1,
    is_pending: 0,
    group_name: 'quick',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp community',
    description: 'Student discussions, study circles, and event alerts',
    url: 'https://chat.whatsapp.com/LFjEpYoRepQ5TZbIe8NVdj',
    is_external: 1,
    is_pending: 0,
    group_name: 'quick',
  },
  {
    id: 'bootcamp-schedule',
    label: 'Bootcamp schedule',
    description: 'Curriculum, timeline, and session resources archive',
    url: 'https://amartya-iitmbs.github.io/introductory-bootcamp/index.html',
    is_external: 1,
    is_pending: 0,
    group_name: 'quick',
  },
  {
    id: 'resources-repo',
    label: 'Resources repository',
    description: 'Curated financial notes, sheets, and modeling notebooks',
    url: '#',
    is_external: 1,
    is_pending: 1,
    group_name: 'quick',
  },
  {
    id: 'iitm-bs',
    label: 'IITM BS Side',
    description: 'Official student portal login and degree academic resources',
    url: '/iitm-bs',
    is_external: 0,
    is_pending: 0,
    group_name: 'quick',
  },
];

// Seed IITM BS portal links
const iitmLinksSeed = [
  {
    id: 'iitm-bs-student-portal',
    label: 'IITM BS Student Portal Login',
    description:
      'The primary single sign-on (SSO) gateway for IIT Madras BS Degree students in Data Science & Applications and Electronic Systems. Access course materials, video lectures, weekly graded assignments, exam schedules, and grade records.',
    url: 'https://ds.study.iitm.ac.in/auth/login?_gl=1*1w4yo3i*_gcl_aw*R0NMLjE3Nzk3MDczNjAuQ2p3S0NBanc1c19RQmhBZEVpd0FERF9nQmlKREZXOVlMa096akRnc2RqdkxpWGtjU09jM2tIS295Wlh0d1RsbkctcDNYWjlqT3hPZ3RSb0NjRDBRQXZEX0J3RQ..*_gcl_au*MTg0Mjc1MDYyNS4xNzc0MjUzMDA3',
    is_external: 1,
    is_pending: 0,
    group_name: 'iitm-bs',
    category: 'portals',
    domain: 'ds.study.iitm.ac.in',
    badge: 'Official Portal',
    highlights: JSON.stringify([
      'Course Dashboard & Video Lectures',
      'Weekly Graded Assignments',
      'Quiz & In-person Exam Registrations',
      'Academic Progress & Grade Reports',
    ]),
  },
];

const insertLinkStmt = db.prepare(`
  INSERT INTO links (id, label, description, url, is_external, is_pending, group_name, category, domain, badge, highlights)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    label = excluded.label,
    description = excluded.description,
    url = excluded.url,
    is_external = excluded.is_external,
    is_pending = excluded.is_pending,
    group_name = excluded.group_name,
    category = excluded.category,
    domain = excluded.domain,
    badge = excluded.badge,
    highlights = excluded.highlights;
`);

for (const link of [...quickLinksSeed, ...iitmLinksSeed]) {
  insertLinkStmt.run(
    link.id,
    link.label,
    link.description,
    link.url,
    link.is_external,
    link.is_pending,
    link.group_name,
    link.category || null,
    link.domain || null,
    link.badge || null,
    link.highlights || null
  );
}

const totalLinks = db.prepare('SELECT COUNT(*) as count FROM links').get();
console.log(`Database seeded with ${totalLinks.count} links.`);
db.close();
console.log('SQLite setup complete.');
