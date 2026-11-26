import type { CategoryMeta, CollectionMeta } from './types.js';

export const CATEGORIES: CategoryMeta[] = [
  { slug: 'developer', name: 'Developer Tools', description: 'JSON, YAML, TOML, SQL, Regex, JWT, UUID, diff, and code formatters.', icon: 'Code2' },
  { slug: 'image', name: 'Image Tools', description: 'Compress, resize, crop, convert formats, strip EXIF, and create favicons.', icon: 'Image' },
  { slug: 'pdf', name: 'PDF Tools', description: 'Merge, split, rotate, watermark, number pages, and convert PDFs.', icon: 'FileText' },
  { slug: 'text', name: 'Text Tools', description: 'Counters, case converters, diffing, deduplication, sorting, and cleanup.', icon: 'Type' },
  { slug: 'security', name: 'Security Tools', description: 'Cryptographic hashes, HMAC, AES-GCM, password strength, and CSP builders.', icon: 'ShieldCheck' },
  { slug: 'calculator', name: 'Calculators', description: 'EMI, SIP, GST, percentages, ROI, compound interest, and unit converters.', icon: 'Calculator' },
  { slug: 'math', name: 'Math & Finance', description: 'Statistics, matrices, bitwise math, prime factors, and modular scales.', icon: 'Sigma' },
  { slug: 'web', name: 'Web & SEO', description: 'Meta/OG previews, JSON-LD schema, robots.txt, sitemaps, and WCAG checks.', icon: 'Globe' },
  { slug: 'business', name: 'Business Tools', description: 'GST invoices, quotations, UPI QR, SaaS metrics, and legal templates.', icon: 'Briefcase' },
  { slug: 'datetime', name: 'Date & Time', description: 'Epoch converters, timezone overlap, working days, and ISO durations.', icon: 'Clock' },
  { slug: 'files', name: 'File Tools', description: 'CSV/JSONL converters, ZIP inspection, magic-byte checks, and checksums.', icon: 'FolderArchive' },
  { slug: 'misc', name: 'QR & Utilities', description: 'QR code generator/scanner, retail barcodes, iCal events, and key testers.', icon: 'QrCode' },
  { slug: 'ui-animation', name: 'UI & Animation', description: 'CSS Grid, Flexbox, Tailwind scales, cubic-bezier, and glassmorphism.', icon: 'Sparkles' },
  { slug: 'document', name: 'Document Tools', description: 'Markdown preview, HTML-to-Markdown, word processing, and extraction.', icon: 'FileCode2' },
  { slug: 'audio', name: 'Audio Tools', description: 'Trim, convert, record, normalize, and inspect audio metadata.', icon: 'Volume2' },
  { slug: 'video', name: 'Video Tools', description: 'Trim, compress, extract frames, and convert video formats.', icon: 'Video' },
  { slug: 'productivity', name: 'Productivity', description: 'Pomodoro timer, Eisenhower matrix, standup notes, and habit trackers.', icon: 'CheckSquare' },
  { slug: 'marketing', name: 'Marketing Tools', description: 'UTM campaign builders, headline analyzers, and social preview cards.', icon: 'Megaphone' },
  { slug: 'games', name: 'Games', description: 'Keyboard and touch-friendly browser puzzles and brain games.', icon: 'Gamepad2' },
  { slug: 'removers', name: 'Removal Tools', description: 'Privacy-first watermark/metadata cleanup and background utilities.', icon: 'Eraser' },
];

export const COLLECTIONS: CollectionMeta[] = [
  { slug: 'developer', name: 'Developer Pack', description: 'Formatters, encoders, JWT, regex, CIDR, and schema generators.', badge: 'Dev' },
  { slug: 'creator', name: 'Creator & Design', description: 'Image optimization, OG cards, favicons, palettes, and CSS builders.', badge: 'Creator' },
  { slug: 'india-essentials', name: 'India Essentials', description: 'INR GST invoices, UPI QR links, SIP/PPF/HRA, and TDS estimators.', badge: 'India' },
  { slug: 'business', name: 'Business & Growth', description: 'Invoices, SaaS unit economics, UTM matrices, and SEO schema tools.', badge: 'Business' },
  { slug: 'student', name: 'Student & Study', description: 'Word counters, math/matrix solvers, Pomodoro, and citation helpers.', badge: 'Student' },
  { slug: 'seo', name: 'SEO & Web Audit', description: 'JSON-LD, robots.txt, sitemaps, OG preview, and WCAG contrast.', badge: 'SEO' },
];

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCollectionBySlug(slug: string): CollectionMeta | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}
