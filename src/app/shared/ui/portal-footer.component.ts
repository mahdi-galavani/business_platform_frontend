import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SiteConfigService, SiteNavLink } from '../../domain/site.config';
import { IconComponent } from './icon.component';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-portal-footer',
  imports: [RouterLink, FormsModule, IconComponent],
  template: `
    <footer class="fd-footer">
      <div class="fd-container">
        <div class="fd-footer-grid">
          <div class="fd-footer-brand">
            <a class="fd-wordmark" [routerLink]="['/site', activeSlug()]">
              @if (siteConfig.brand().logoUrl; as logo) {
                <img class="fd-logo-img" [src]="logo" [alt]="displayBrand()">
              } @else {
                <span class="fd-wordmark-dot" aria-hidden="true">{{ siteConfig.brand().shortMark }}</span>
              }
              <span>{{ displayBrand() }}</span>
            </a>
            <p class="fd-footer-desc">
              {{ siteConfig.brand().description }}
            </p>

            @if (siteConfig.contact().phone || siteConfig.contact().email || siteConfig.contact().address) {
              <ul class="fd-footer-contact">
                @if (siteConfig.contact().phone) {
                  <li>
                    <app-icon name="phone"/>
                    <a [href]="siteConfig.contact().phoneHref" dir="ltr" class="tabular">
                      {{ siteConfig.contact().phone }}
                    </a>
                  </li>
                }
                @if (siteConfig.contact().email) {
                  <li>
                    <app-icon name="mail"/>
                    <a [href]="'mailto:' + siteConfig.contact().email" dir="ltr">
                      {{ siteConfig.contact().email }}
                    </a>
                  </li>
                }
                @if (siteConfig.contact().address) {
                  <li>
                    <app-icon name="mapPin"/>
                    @if (siteConfig.contact().mapUrl; as mapUrl) {
                      <a [href]="mapUrl" target="_blank" rel="noopener noreferrer">
                        {{ siteConfig.contact().address }}
                      </a>
                    } @else {
                      <span>{{ siteConfig.contact().address }}</span>
                    }
                  </li>
                }
              </ul>
            }

            @if (siteConfig.activeSocials().length > 0) {
              <div class="fd-footer-socials" [attr.aria-label]="siteConfig.footer().socialHeading">
                @for (social of siteConfig.activeSocials(); track social.id) {
                  <a
                    class="fd-social-link"
                    [href]="social.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    [attr.aria-label]="social.label + ' ' + displayBrand()"
                    [title]="social.label + (social.handle ? ' · ' + social.handle : '')">
                    <app-icon [name]="social.id"/>
                  </a>
                }
              </div>
            }
          </div>

          @for (col of visibleColumns(); track col.id) {
            <div>
              <h3 class="fd-footer-heading">{{ col.heading }}</h3>
              <ul class="fd-footer-links">
                @for (link of col.links; track link.id) {
                  <li>
                    @if (link.externalUrl) {
                      <a [href]="link.externalUrl" target="_blank" rel="noopener noreferrer">
                        {{ link.label }}
                      </a>
                    } @else {
                      <a [routerLink]="linkFor(link)" [fragment]="link.fragment">
                        {{ link.label }}
                      </a>
                    }
                  </li>
                }
              </ul>
            </div>
          }

          @if (siteConfig.footer().newsletter.enabled) {
            <div>
              <h3 class="fd-footer-heading">{{ siteConfig.footer().newsletter.heading }}</h3>
              <p class="fd-footer-note">{{ siteConfig.footer().newsletter.description }}</p>
              @if (subscribed()) {
                <p class="fd-footer-success" role="status">
                  <app-icon name="check"/>
                  {{ siteConfig.footer().newsletter.successMessage }}
                </p>
              } @else {
                <form class="fd-newsletter-form" (ngSubmit)="subscribe()">
                  <label class="sr-only" for="fd-newsletter-email">نشانی ایمیل</label>
                  <input
                    id="fd-newsletter-email"
                    name="email"
                    type="email"
                    dir="ltr"
                    [placeholder]="siteConfig.footer().newsletter.placeholder"
                    [(ngModel)]="email"
                    required>
                  <button type="submit" class="fd-btn fd-btn-primary">
                    {{ siteConfig.footer().newsletter.buttonLabel }}
                  </button>
                </form>
              }
            </div>
          }
        </div>

        <div class="fd-footer-bottom">
          <span>© {{ siteConfig.brand().copyrightYear }} {{ displayBrand() }} · {{ siteConfig.brand().copyrightNotice }}</span>
          <span class="fd-footer-meta">{{ siteConfig.brand().footerMeta }}</span>
        </div>
      </div>
    </footer>
  `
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
