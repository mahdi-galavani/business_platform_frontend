import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { IconComponent } from '../shared/ui/icon.component';
import { groups, linkFor } from './navigation';
import { AuthSession } from '../core/auth';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, IconComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private router = inject(Router);
  auth = inject(AuthSession);
  private events = toSignal(this.router.events.pipe(filter(e => e instanceof NavigationEnd)), { initialValue: null });
  url = computed(() => this.events()?.urlAfterRedirects ?? '/');
  groups = groups;
  linkFor = linkFor;
  drawer = signal(false);
  searchOpen = signal(false);
  query = signal('');
  all = groups.flatMap(g => g.items);
  matches = computed(() => this.all.filter(x => x.label.includes(this.query().trim())));
  title = computed(() => this.url().startsWith('/learning-room/') ? 'نمای کلاس' :
    this.all.find(x => linkFor(x.key) === this.url().split('?')[0])?.label ?? 'وب‌سایت عمومی');
  active(key: string) { return this.url().split('?')[0] === linkFor(key); }
  navigate(key: string) {
    this.drawer.set(false); this.searchOpen.set(false); this.query.set('');
    void this.router.navigateByUrl(linkFor(key));
  }
  date = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
}
