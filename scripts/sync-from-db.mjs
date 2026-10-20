import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dbPath = path.join(rootDir, 'data', 'society.db');

if (!fs.existsSync(dbPath)) {
  console.error(`Database not found at ${dbPath}. Run npm run db:init first.`);
  process.exit(1);
}

const db = new DatabaseSync(dbPath);

// Fetch links
const links = db.prepare('SELECT * FROM links ORDER BY created_at ASC').all();
const quickLinks = links
  .filter((l) => l.group_name === 'quick')
  .map((l) => ({
    id: l.id,
    label: l.label,
    description: l.description,
    url: l.url,
    isExternal: Boolean(l.is_external),
    isPending: Boolean(l.is_pending),
  }));

const iitmLinks = links
  .filter((l) => l.group_name === 'iitm-bs')
  .map((l) => ({
    id: l.id,
    title: l.label,
    category: l.category || 'portals',
    categoryLabel: 'Official Portals',
    description: l.description,
    url: l.url,
    isExternal: Boolean(l.is_external),
    isOfficial: true,
    domain: l.domain || '',
    badge: l.badge || 'Official Portal',
    highlights: l.highlights ? JSON.parse(l.highlights) : [],
    isPrimary: true,
  }));

// Fetch articles and resources
const articles = db.prepare('SELECT * FROM articles ORDER BY published_at DESC').all();
const resources = db.prepare('SELECT * FROM resources ORDER BY title ASC').all();

console.log(`Synced from SQLite: ${quickLinks.length} quick links, ${iitmLinks.length} IITM links, ${articles.length} articles, ${resources.length} resources.`);
db.close();
