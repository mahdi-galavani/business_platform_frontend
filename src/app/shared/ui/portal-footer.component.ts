import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SiteConfigService, SiteNavLink } from '../../domain/site.config';
import { IconComponent } from './icon.component';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-portal-footer',
  imports: [RouterLink, FormsModule, IconComponent],
  templateUrl: './portal-footer.component.html'
})
export class PortalFooterComponent {
  readonly slug = input.required<string>();
  readonly brandName = input<string>('');

  readonly siteConfig = inject(SiteConfigService);
  private readonly toast = inject(ToastService);

  email = '';
  readonly subscribed = signal(false);

  readonly activeSlug = computed(() => this.slug() || this.siteConfig.brand().slug);
  readonly displayBrand = computed(() => this.brandName().trim() || this.siteConfig.brand().name);

  /** Footer columns with links to disabled modules (shop / academy) removed. */
  readonly visibleColumns = computed(() =>
    this.siteConfig.footer().columns.map(col => ({
      ...col,
      links: col.links.filter(link => {
        if (link.sitePath === 'courses') return this.siteConfig.isModuleEnabled('academy');
        if (link.sitePath === 'shop' || link.sitePath === 'orders') {
          return this.siteConfig.isModuleEnabled('commerce');
        }
        return true;
      })
    }))
  );

  linkFor(link: SiteNavLink): string[] | null {
    return this.siteConfig.routerLinkFor(this.activeSlug(), link);
  }

  subscribe(): void {
    if (!this.email.trim() || !this.email.includes('@')) return;
    this.subscribed.set(true);
    this.email = '';
    this.toast.show(this.siteConfig.footer().newsletter.toastMessage);
  }
}
