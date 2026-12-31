import { Component, computed, input } from '@angular/core';
import { marked } from 'marked';

@Component({
  selector: 'app-markdown',
  templateUrl: './markdown.component.html'
})
export class MarkdownComponent {
  text = input('');
  html = computed(() => marked.parse(this.text(), { async: false }));
}
