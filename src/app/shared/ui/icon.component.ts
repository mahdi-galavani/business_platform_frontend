import { Component, input } from '@angular/core';

const paths: Record<string, string> = {
  home: 'M3 10 12 3l9 7v10h-7v-6h-4v6H3z',
  grid: 'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z',
  book: 'M12 6C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 2zm0 0v15',
  box: 'm3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10',
  cart: 'M2 3h3l3 12h11l3-9H6m3 15h.01m9-.01h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8-7a4 4 0 0 1 0 7m3 9v-2a4 4 0 0 0-3-4',
  wallet: 'M3 6a2 2 0 0 1 2-2h14v4H5a2 2 0 0 0 0 4h16v7H5a2 2 0 0 1-2-2zm18 6h-5a2 2 0 0 0 0 4h5',
  file: 'M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8m-8 4h8',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-9 12a3 3 0 0 0 6 0',
  chart: 'M3 21h18M6 17v-5m6 5V5m6 12V9',
  upload: 'M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14m5-2 6 6',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  plus: 'M12 4v16M4 12h16',
  refresh: 'M20 7v5h-5M4 17v-5h5M5 9a8 8 0 0 1 14-2l1 5M4 12l1 5a8 8 0 0 0 14-2',
  layers: 'm12 3 10 5-10 5L2 8zm-10 9 10 5 10-5m-20 4 10 5 10-5',
  calendar: 'M3 5h18v16H3z M7 2v6m10-6v6M3 10h18',
  close: 'M5 5l14 14M19 5 5 19',
  edit: 'm4 16 12-12 4 4L8 20H4z M13 7l4 4',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m-10-10h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
  check: 'm4 12 5 5L20 6',
  briefcase: 'M3 7h18v14H3z M8 7V3h8v4M3 12h18',
};

@Component({
  selector: 'app-icon',
  template: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="path()"/></svg>',
  styles: [':host{display:inline-flex;width:1.2em;height:1.2em;flex:none}svg{width:100%;height:100%}']
})
export class IconComponent {
  name = input.required<string>();
  path() { return paths[this.name()] ?? paths['grid']; }
}
