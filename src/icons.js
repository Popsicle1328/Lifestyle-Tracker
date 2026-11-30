const paths={
 home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
 sleep:'<path d="M20.5 15.5A9 9 0 0 1 8.5 3.5a9 9 0 1 0 12 12Z"/>',
 workout:'<path d="m6.2 8.5 2.3-2.3 9.3 9.3-2.3 2.3z"/><path d="m3.2 10.2 2.5-2.5M5 12l-2.4-2.4m15.7 5.9 2.5-2.5m-1.1 4.3 2.4 2.4"/>',
 nutrition:'<path d="M3 4v7a3 3 0 0 0 6 0V4M6 4v17M15 21V9c0-3.5 1.9-5.4 6-5v9h-6"/>',
 skincare:'<path d="M12 3c1.7 4.5 4.1 7 7.3 9.7-1.2 5.1-4.3 8.3-7.3 8.3s-6.1-3.2-7.3-8.3C7.9 10 10.3 7.5 12 3Z"/><path d="m17.3 3 .8 2.3 2.3.8-2.3.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
 settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 chevronLeft:'<path d="m14 6-6 6 6 6"/>',chevronRight:'<path d="m10 6 6 6-6 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 4 4 10-10"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 drop:'<path d="M12 3s-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 leaf:'<path d="M21 3C11 3 4 6 4 14a7 7 0 0 0 7 7c8 0 10-9 10-18Z"/><path d="M4 21c3-5 7-9 14-14"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',trash:'<path d="M4 7h16m-10 0V4h4v3m-8 0 1 14h10l1-14M10 11v7m4-7v7"/>',
 edit:'<path d="m3 17 1 4 4-1L20 8a2.8 2.8 0 0 0-4-4L4 16z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 3"/>',
 apple:'<path d="M12 8c-2-4-8-3-8 5 0 6 4 9 8 7 4 2 8-1 8-7 0-8-6-9-8-5Zm0-1c0-3 1-4 4-5"/>',
 biceps:'<path d="M3 17c1.5-2 2.7-4 5-4 1-3 2-6 5-6l3 2-1 3c3 0 5 3 5 6-4 3-13 3-17-1Z"/>',weight:'<path d="M8 6a4 4 0 0 1 8 0M5 9h14l3 12H2L5 9Z"/>',heart:'<path d="M20.5 8.5c0 5-8.5 11.5-8.5 11.5S3.5 13.5 3.5 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8.5 2.5Z"/>'
};
export const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="i i-${name}">${paths[name]||paths.home}</svg>`;
