import { Component, input } from '@angular/core';

const paths: Record<string, string> = {
  home: 'M3 10 12 3l9 7v10h-7v-6h-4v6H3z',
  grid: 'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z',
  book: 'M12 6C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 2zm0 0v15',
  box: 'm3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10',
  cart: 'M2 3h3l3 12h11l3-9H6m3 15h.01m9-.01h.01',
  bag: 'M6 7h12l1 13H5L6 7zm3 0a3 3 0 0 1 6 0',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8-7a4 4 0 0 1 0 7m3 9v-2a4 4 0 0 0-3-4',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  wallet: 'M3 6a2 2 0 0 1 2-2h14v4H5a2 2 0 0 0 0 4h16v7H5a2 2 0 0 1-2-2zm18 6h-5a2 2 0 0 0 0 4h5',
  file: 'M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8m-8 4h8',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-9 12a3 3 0 0 0 6 0',
  chart: 'M3 21h18M6 17v-5m6 5V5m6 12V9',
  upload: 'M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14m5-2 6 6',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  arrowLeft: 'M19 12H5m6 6-6-6 6-6',
  arrowRight: 'M5 12h14m-6-6 6 6-6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  plus: 'M12 4v16M4 12h16',
  minus: 'M5 12h14',
  refresh: 'M20 7v5h-5M4 17v-5h5M5 9a8 8 0 0 1 14-2l1 5M4 12l1 5a8 8 0 0 0 14-2',
  layers: 'm12 3 10 5-10 5L2 8zm-10 9 10 5 10-5m-20 4 10 5 10-5',
  calendar: 'M3 5h18v16H3z M7 2v6m10-6v6M3 10h18',
  close: 'M5 5l14 14M19 5 5 19',
  edit: 'm4 16 12-12 4 4L8 20H4z M13 7l4 4',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m-10-10h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
  check: 'm4 12 5 5L20 6',
  briefcase: 'M3 7h18v14H3z M8 7V3h8v4M3 12h18',
  heart: 'M12 21s-7.5-4.8-9.5-9.1C1 8.5 3.1 5 6.8 5c2.1 0 3.6 1.1 5.2 2.9C13.6 6.1 15.1 5 17.2 5 20.9 5 23 8.5 21.5 11.9 19.5 16.2 12 21 12 21z',
  trash: 'M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 5v5m4-5v5',
  palette: 'M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.2a3.8 3.8 0 0 0 3.8-3.8C21 6.7 17 3 12 3zm-4.5 7.5h.01M10 7h.01M14.5 7.5h.01M17 11h.01',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8m0-6v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeOff: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-6 0-10-8-10-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22',
  lock: 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
  sliders: 'M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4',
  filter: 'M3 5h18l-7 8v6l-4-2v-4z',
  rotate: 'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9',
  external: 'M14 3h7v7m-11 4L21 3m-4 11v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h5',
  star: 'M12 2.5 14.9 9l7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.6 9.1 9z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-14v5l3 2'
};

@Component({
  selector: 'app-icon',
  template: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="path()"/></svg>',
  styles: [':host{display:inline-flex;width:1.18em;height:1.18em;flex:none;vertical-align:middle}svg{width:100%;height:100%}']
})
export class IconComponent {
  name = input.required<string>();
  path() { return paths[this.name()] ?? paths['grid']; }
}
