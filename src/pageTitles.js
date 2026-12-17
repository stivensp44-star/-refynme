// Browser-tab / search titles per page (owner ruling 2026-12-16): unique,
// 60 characters or fewer, statewide — never a street address (Rule 8), never
// "free". Blog articles set their own title in Article.jsx.
// The build (scripts/prerender.mjs) fails if any title is over 60.
export const PAGE_TITLES = {
  '/': 'RefynMe — Medical Weight Loss & Aesthetics in Massachusetts',
  '/about': 'About Mydwine Pierre Louis, NP — RefynMe',
  '/services': 'Weight Loss, Botox, Hormones & DOT Exams — RefynMe',
  '/weight-loss': 'Medically Supervised Weight Loss & GLP-1 — RefynMe',
  '/aesthetics': 'Botox, Dysport & Lip Filler — RefynMe',
  '/contact': 'Contact RefynMe Medical and Wellness',
  '/services/dot-exams': 'DOT Physical Exams for Commercial Drivers — RefynMe',
  '/services/hormone-vitamin-therapy': 'Hormone & IV Vitamin Therapy — RefynMe',
  '/privacy-policy': 'Privacy Policy — RefynMe',
  '/terms': 'Terms & Conditions — RefynMe',
  '/blog': 'Blog — RefynMe Medical and Wellness',
}

// '/about/' and '/about' share a title
export const titleFor = (pathname) => PAGE_TITLES[pathname.replace(/(.)\/$/, '$1')]
