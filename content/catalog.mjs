export const services = [
  {
    id: 'seo', title: 'Search engine optimization', icon: 'search',
    summary: 'Get found in search and on maps. We improve technical SEO, page content, local listings, and product visibility.',
    previousKeys: 'seo-strategy local-seo technical-seo on-page-seo off-page-seo ecommerce-seo'
  },
  {
    id: 'websites', title: 'Website design & optimization', icon: 'panels',
    summary: 'Build, maintain, or improve a website that loads quickly and makes it easy for visitors to enquire or buy.',
    previousKeys: 'website-building website-optimization'
  },
  {
    id: 'research', title: 'Keyword & competitor research', icon: 'chart',
    summary: 'Find out what customers search for, what competitors cover, and which pages are worth building or improving first.',
    previousKeys: 'keyword-research competitor-analysis'
  },
];

export const enquiryChoices = [
  { id: 'consultation', title: 'General consultation' },
  { id: 'audit', title: 'Free SEO audit', previousKeys: 'website-audits' },
  ...services
];

export const acceptedEnquiryServices = [
  ...enquiryChoices.map(({ title }) => title),
  'SEO Strategy & Consulting',
  'Local SEO',
  'Technical SEO',
  'On-Page SEO',
  'Off-Page SEO',
  'E-commerce SEO',
  'Website Building & Maintenance',
  'Website SEO Audits',
  'Website Optimization',
  'Keyword Research',
  'Competitor Analysis',
];
