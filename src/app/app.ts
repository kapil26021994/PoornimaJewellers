import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { Header } from './components/header';
import { BottomNav, TabType } from './components/bottom-nav';
import { Toast } from './components/toast';
import { PwaInstallSheet } from './components/pwa-install';
import { PwaService } from './services/pwa.service';
import { SaleModal } from './pages/sale-modal';
import { PurchaseModal } from './pages/purchase-modal';
import { ExpenseModal } from './pages/expense-modal';
import { JewelleryService } from './services/jewellery.service';

type SubViewRoute =
  | 'catalog'
  | 'girwa'
  | 'item-category'
  | 'purchases'
  | 'suppliers'
  | 'expenses'
  | 'reports'
  | 'settings';

function isMainTab(value: unknown): value is TabType {
  return value === 'dashboard'
    || value === 'inventory'
    || value === 'sales'
    || value === 'customers'
    || value === 'more';
}

function isSubViewRoute(value: string): value is SubViewRoute {
  return value === 'catalog'
    || value === 'girwa'
    || value === 'item-category'
    || value === 'purchases'
    || value === 'suppliers'
    || value === 'expenses'
    || value === 'reports'
    || value === 'settings';
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    Header,
    BottomNav,
    Toast,
    PwaInstallSheet,
    SaleModal,
    PurchaseModal,
    ExpenseModal
  ],
  templateUrl: './app.html'
})
export class App {
  private readonly router = inject(Router);
  private readonly navigationEnd = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      startWith(null)
    ),
    { initialValue: null }
  );
  readonly pwa = inject(PwaService);
  readonly service = inject(JewelleryService);

  readonly currentSection = computed(() => {
    this.navigationEnd();
    const primaryRoute = this.router.parseUrl(this.router.url).root.children['primary'];
    return primaryRoute?.segments[0]?.path || 'dashboard';
  });

  readonly activeTab = computed<TabType>(() => {
    this.navigationEnd();
    const urlTree = this.router.parseUrl(this.router.url);
    const currentRoute = urlTree.root.children['primary']?.segments[0]?.path;
    if (isMainTab(currentRoute)) return currentRoute;

    const sourceTab = urlTree.queryParams['from'];
    return isMainTab(sourceTab) ? sourceTab : 'more';
  });

  onTabChange(tab: TabType) {
    void this.router.navigateByUrl(`/${tab}`);
  }

  onDesktopSectionChange(section: string) {
    if (isMainTab(section)) {
      this.onTabChange(section);
      return;
    }

    if (isSubViewRoute(section)) {
      void this.router.navigate([section], { queryParams: { from: this.activeTab() } });
    }
  }
}
