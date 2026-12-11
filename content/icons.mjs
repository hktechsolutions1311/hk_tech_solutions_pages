const paths = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  panels: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
  chart: '<path d="M3 3v18h18m-13-5 4-5 4 2 5-6"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  list: '<path d="m3 6 1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2M10 6h11m-11 6h11m-11 6h11"/>',
  health: '<path d="M22 12h-4l-3 9-6-18-3 9H2"/>',
  book: '<path d="M12 7v14M3 18a2 2 0 0 1 2-2h4a3 3 0 0 1 3 3 3 3 0 0 1 3-3h4a2 2 0 0 1 2 2V5a2 2 0 0 0-2-2h-4a3 3 0 0 0-3 3 3 3 0 0 0-3-3H5a2 2 0 0 0-2 2z"/>',
  building: '<path d="M3 21h18M5 21V5l8-2v18m0-13 6 2v11M9 7v1m0 4v1m0 4v1m7-4v1m0 3v1"/>',
  bag: '<path d="M4 8h16l1 13H3L4 8zm4 2V7a4 4 0 0 1 8 0v3"/>',
  bed: '<path d="M3 18v-6h18v6m-18-2h18M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M8 12V9h3v3m2 0V9h3v3"/>',
  food: '<path d="M3 2v7a3 3 0 0 0 6 0V2M6 2v20M21 2v20m0-20c-4 1-6 6-6 9 0 1 1 2 2 2h4"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18m-9 0v2"/>',
  factory: '<path d="M2 20V9l7 4V9l7 4V4h4l2 16H2zm4-3h1m4 0h1m4 0h1"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.5 1.5m2.5 6a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
};
export const icon = (name, classes = 'icon') => '<svg class="' + classes + '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
