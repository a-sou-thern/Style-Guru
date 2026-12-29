import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUILD_INFO } from '../shared/build-info.generated';

@Component({
  selector: 'sg-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="stack">
            <p class="brand">Style-Guru</p>
            <p class="muted">
              Shared tokens, themes and components for shop websites. Less, but better.
            </p>
          </div>
          <nav aria-label="System">
            <p class="label">System</p>
            <a routerLink="/foundations">Foundations</a>
            <a routerLink="/components">Components</a>
            <a routerLink="/shop-components">Shop</a>
            <a routerLink="/content">Content</a>
            <a routerLink="/charts">Charts</a>
          </nav>
          <nav aria-label="Examples">
            <p class="label">Examples</p>
            <a routerLink="/dashboard">Dashboard</a>
            <a routerLink="/report">Report</a>
            <a routerLink="/shop">Example shop</a>
          </nav>
          <nav aria-label="Source">
            <p class="label">Source</p>
            <a href="https://github.com/a-sou-thern/Style-Guru" rel="noopener">GitHub</a>
          </nav>
        </div>
        <div class="footer-base small">
          <span>The products, prices and figures in the examples are made up.</span>
          <span>
            @if (build.tag) {
              Version {{ build.version }}, {{ build.date }}
            } @else {
              Preview{{ build.commit ? ' ' + build.commit : '' }}, {{ build.date }}
            }
          </span>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly build = BUILD_INFO;
}
