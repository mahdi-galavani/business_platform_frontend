import { Component, computed, input } from '@angular/core';
import { marked } from 'marked';

@Component({
  selector: 'app-markdown',
  template: '<div class="markdown-body" [innerHTML]="html()"></div>'
})
export class MarkdownComponent {
  text = input('');
  html = computed(() => marked.parse(this.text(), { async: false }));
}
