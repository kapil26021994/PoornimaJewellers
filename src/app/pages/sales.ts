import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JewelleryService } from '../services/jewellery.service';
import { SaleModal } from './sale-modal';
import { InvoiceModal } from './invoice-modal';
import { InvoiceDocument } from './invoice-document';
import { SalesTrendChart } from '../components/sales-trend-chart';
import { Sale } from '../models/jewellery.model';
import { TablePagination } from '../components/table-pagination';
import { paginateItems } from '../utils/table';

type SaleColumn = 'invoice' | 'customer' | 'items' | 'payment' | 'subtotal' | 'gst' | 'grandTotal';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-sales',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, SaleModal, InvoiceModal, InvoiceDocument, SalesTrendChart, TablePagination],
  template: `
    <div class="sales-page-shell space-y-3 lg:space-y-2.5 pb-24 lg:pb-6 relative min-h-[75vh]">

      <section class="bg-white rounded-2xl border border-neutral-200 shadow-xs p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span class="material-icons text-amber-600">picture_as_pdf</span>
            <div>
              <h2 class="text-sm font-bold text-neutral-900">Bulk invoice PDF</h2>
              <p class="text-[11px] text-neutral-500">Prepare invoices by month or year to share with your CA.</p>
            </div>
          </div>
          <button
            type="button"
            (click)="toggleExport()"
            class="rounded-lg bg-neutral-900 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-neutral-800 inline-flex items-center gap-1.5 cursor-pointer">
            <span class="material-icons" [style.fontSize.px]="15">{{ exportOpen() ? 'close' : 'file_download' }}</span>
            {{ exportOpen() ? 'Close export' : 'Prepare PDF' }}
          </button>
        </div>

        @if (exportOpen()) {
          <div class="mt-3 border-t border-neutral-100 pt-3 flex flex-wrap items-end gap-3">
            <label class="text-[11px] font-semibold text-neutral-600">
              Period
              <select
                class="mt-1 block rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs text-neutral-900"
                [value]="exportPeriod()"
                (change)="onExportPeriodChange($event)">
                <option value="month">Month-wise</option>
                <option value="year">Year-wise</option>
              </select>
            </label>
            @if (exportPeriod() === 'month') {
              <label class="text-[11px] font-semibold text-neutral-600">
                Month
                <select
                  class="mt-1 block rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs text-neutral-900"
                  [value]="exportMonth()"
                  (change)="onExportMonthChange($event)">
                  @for (month of months; track month.value) {
                    <option [value]="month.value">{{ month.label }}</option>
                  }
                </select>
              </label>
            }
            <label class="text-[11px] font-semibold text-neutral-600">
              Year
              <select
                class="mt-1 block rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs text-neutral-900"
                [value]="exportYear()"
                (change)="onExportYearChange($event)">
                @for (year of availableYears(); track year) {
                  <option [value]="year">{{ year }}</option>
                }
              </select>
            </label>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs text-neutral-600">
                @if (selectedSales().length > 0) {
                  {{ selectedSales().length }} selected invoice{{ selectedSales().length === 1 ? '' : 's' }}
                } @else {
                  {{ exportSales().length }} invoice{{ exportSales().length === 1 ? '' : 's' }} ·
                  {{ exportPeriodLabel() }}
                }
              </span>
              <button
                type="button"
                (click)="printBulkInvoices()"
                [disabled]="exportInvoices().length === 0"
                class="rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-neutral-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer">
                <span class="material-icons" [style.fontSize.px]="15">picture_as_pdf</span>
                {{ selectedSales().length > 0 ? 'Print selected' : 'Print / Save PDF' }}
              </button>
            </div>
          </div>
        }
      </section>

      <div class="bg-white rounded-xl border border-neutral-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <label class="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
          <input
            type="checkbox"
            [checked]="allFilteredSalesSelected()"
            [indeterminate]="someFilteredSalesSelected()"
            [disabled]="filteredSales().length === 0"
            (change)="toggleAllFilteredSales($event)"
            class="h-4 w-4 accent-amber-500"
            aria-label="Select all visible sales invoices" />
          <span>Select all visible invoices ({{ filteredSales().length }})</span>
        </label>
        <div class="flex items-center gap-3 text-xs">
          <span class="font-semibold text-neutral-600">{{ selectedSales().length }} selected</span>
          @if (selectedSales().length > 0) {
            <button type="button" (click)="clearSaleSelection()" class="font-semibold text-amber-700 hover:text-amber-900 cursor-pointer">
              Clear selection
            </button>
          }
        </div>
      </div>

                <!-- Desktop-Only Unified Search, Filter & Primary CTA Toolbar (>= 1024px) -->
      <div class="hidden lg:flex items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-neutral-200 shadow-xs">
        <div class="flex items-center space-x-3 flex-1 min-w-0">
          <div class="flex w-72 xl:w-80 shrink-0 items-center gap-2 rounded-xl bg-neutral-50 border border-neutral-200 px-3 focus-within:border-amber-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition">
            <span class="material-icons text-neutral-400 shrink-0 pointer-events-none" [style.fontSize.px]="16">search</span>
            <input
              type="text"
              [value]="searchQuery()"
              (input)="onSearchInput($event)"
              placeholder="Search invoice #, customer, item..."
              class="flex-1 min-w-0 py-1.5 bg-transparent border-0 text-xs outline-none focus:ring-0" />
            @if (searchQuery()) {
              <button
                type="button"
                (click)="clearSearch()"
                class="text-neutral-400 hover:text-neutral-700 cursor-pointer shrink-0"
                title="Clear Search">
                <span class="material-icons leading-none" [style.fontSize.px]="15">close</span>
              </button>
            }
          </div>
        </div>

        <div class="flex items-center space-x-2.5 shrink-0">
          <span class="text-[11px] font-semibold text-neutral-500 tabular-nums">
            {{ filteredSales().length }} {{ filteredSales().length === 1 ? 'invoice' : 'invoices' }}
          </span>
          <button
            type="button"
            (click)="isSaleModalOpen.set(true)"
            class="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-2.5 py-1.5 rounded-lg text-[11px] flex items-center space-x-1 shadow-xs transition cursor-pointer shrink-0">
            <span class="material-icons text-sm">add</span>
            <span>Add New Sale</span>
          </button>
        </div>
      </div>
      <!-- Sales Invoices: Compact Table on Desktop (>= lg), Native List on Mobile/Tablet (< lg) -->
      @if (filteredSales().length === 0) {
        <div class="bg-white rounded-3xl lg:rounded-2xl p-10 text-center border border-neutral-200 shadow-xs">
          <span class="material-icons text-4xl text-neutral-300 mb-2">receipt_long</span>
          <h4 class="font-bold text-neutral-800 text-sm">No sales invoices found</h4>
          <p class="text-xs text-neutral-500 mt-1">
            {{ searchQuery() || selectedPaymentMode() !== 'All' ? 'Try clearing or changing your search/payment filter.' : 'Tap Add New Sale to create your first bill.' }}
          </p>
        </div>
      } @else {
        <!-- Desktop Compact Sales Table (>= 1024px) -->
        <div class="hidden lg:block bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-neutral-50 border-b border-neutral-200 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  <th class="pl-3 pr-1 py-2 w-8"><span class="sr-only">Select</span></th>
                  <th class="pl-3 pr-2 py-2"><button type="button" (click)="toggleSort('invoice')" class="cursor-pointer">Invoice # & Date {{ sortIndicator('invoice') }}</button></th>
                  <th class="px-2 py-2"><button type="button" (click)="toggleSort('customer')" class="cursor-pointer">Customer {{ sortIndicator('customer') }}</button></th>
                  <th class="px-2 py-2"><button type="button" (click)="toggleSort('items')" class="cursor-pointer">Jewellery Items {{ sortIndicator('items') }}</button></th>
                  <th class="px-2 py-2 text-center"><button type="button" (click)="toggleSort('payment')" class="cursor-pointer">Payment {{ sortIndicator('payment') }}</button></th>
                  <th class="px-2 py-2 text-right"><button type="button" (click)="toggleSort('subtotal')" class="cursor-pointer">Subtotal / Disc {{ sortIndicator('subtotal') }}</button></th>
                  <th class="px-2 py-2 text-right"><button type="button" (click)="toggleSort('gst')" class="cursor-pointer">GST {{ sortIndicator('gst') }}</button></th>
                  <th class="px-2 py-2 text-right"><button type="button" (click)="toggleSort('grandTotal')" class="cursor-pointer">Grand Total {{ sortIndicator('grandTotal') }}</button></th>
                  <th class="pl-2 pr-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100 text-xs">
                @for (sale of visibleSales(); track sale.id) {
                  <tr class="hover:bg-amber-50/40 transition-colors">
                    <td class="pl-3 pr-1 py-1.5">
                      <input
                        type="checkbox"
                        [checked]="selectedSaleIds().has(sale.id)"
                        (change)="onSaleSelectionChange(sale.id, $event)"
                        class="h-4 w-4 accent-amber-500"
                        [attr.aria-label]="'Select invoice ' + sale.invoiceNo" />
                    </td>
                    <td class="pl-2 pr-2 py-1.5 whitespace-nowrap leading-tight">
                      <div class="font-mono font-bold text-amber-700 text-[11px]">{{ sale.invoiceNo }}</div>
                      <div class="text-[10px] text-neutral-500">{{ sale.date }}</div>
                    </td>
                    <td class="px-2 py-1.5 whitespace-nowrap leading-tight">
                      <div class="font-bold text-neutral-900">{{ sale.customerName }}</div>
                      <div class="text-[10px] text-neutral-500">{{ sale.customerPhone }}</div>
                    </td>
                    <td class="px-2 py-1.5 leading-tight max-w-[240px]">
                      @if (sale.items[0]; as firstItem) {
                        <div class="font-semibold text-neutral-800 truncate">{{ firstItem.productName }}</div>
                        <div class="text-[10px] text-neutral-500">
                          {{ firstItem.productCode }} • {{ sale.items.length }} {{ sale.items.length === 1 ? 'item' : 'items' }}
                        </div>
                      } @else {
                        <span class="text-[10px] text-neutral-400">No items</span>
                      }
                    </td>
                    <td class="px-2 py-1.5 text-center whitespace-nowrap">
                      <span [class]="getModeBadgeClass(sale.paymentMode)" class="inline-flex items-center space-x-1 px-2 py-0.5 text-[10px] font-bold rounded-full">
                        <span class="material-icons" [style.fontSize.px]="12">{{ getModeIcon(sale.paymentMode) }}</span>
                        <span>{{ sale.paymentMode }}</span>
                      </span>
                    </td>
                    <td class="px-2 py-1.5 text-right whitespace-nowrap tabular-nums leading-tight">
                      <div class="font-semibold text-neutral-800">₹{{ sale.subtotal | number:'1.0-0' }}</div>
                      @if (sale.discountTotal > 0) {
                        <div class="text-[10px] text-emerald-700 font-semibold">-₹{{ sale.discountTotal | number:'1.0-0' }} disc</div>
                      }
                    </td>
                    <td class="px-2 py-1.5 text-right whitespace-nowrap text-neutral-600 tabular-nums">
                      <div>₹{{ sale.gstAmount | number:'1.0-0' }}</div>
                      <div class="text-[9px] text-neutral-400">{{ sale.gstRate }}%</div>
                    </td>
                    <td class="px-2 py-1.5 text-right whitespace-nowrap font-extrabold text-neutral-950 tabular-nums">
                      ₹{{ sale.grandTotal | number:'1.0-0' }}
                    </td>
                    <td class="pl-2 pr-3 py-1.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openInvoice(sale)"
                        class="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-amber-300 text-[11px] font-bold inline-flex items-center space-x-1 transition cursor-pointer">
                        <span class="material-icons" [style.fontSize.px]="13">receipt_long</span>
                        <span>Invoice</span>
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        <app-table-pagination
          class="mt-2 hidden lg:block"
          [page]="currentPage()"
          [pageSize]="pageSize()"
          [totalItems]="filteredSales().length"
          (pageChange)="currentPage.set($event)"
          (pageSizeChange)="onPageSizeChange($event)" />

        <!-- Mobile & Tablet Native Transaction List (< 1024px) -->
        <div class="lg:hidden bg-white rounded-3xl border border-neutral-200 shadow-xs divide-y divide-neutral-100 overflow-hidden">
          @for (sale of visibleSales(); track sale.id) {
            <div class="w-full px-3.5 py-3 flex items-center gap-3">
              <input
                type="checkbox"
                [checked]="selectedSaleIds().has(sale.id)"
                (change)="onSaleSelectionChange(sale.id, $event)"
                class="h-4 w-4 shrink-0 accent-amber-500"
                [attr.aria-label]="'Select invoice ' + sale.invoiceNo" />
              <button
                type="button"
                (click)="openInvoice(sale)"
                class="min-w-0 flex-1 flex items-center justify-between gap-3 text-left hover:bg-amber-50/40 active:bg-amber-50/80 transition cursor-pointer group">
              <div class="flex items-center space-x-3 min-w-0 flex-1">
                <div [class]="getModeIconClass(sale.paymentMode)"
                  class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border">
                  <span class="material-icons" [style.fontSize.px]="18">{{ getModeIcon(sale.paymentMode) }}</span>
                </div>

                <div class="min-w-0 flex-1">
                  <div class="flex items-center space-x-1.5">
                    <span class="font-bold text-xs sm:text-sm text-neutral-900 truncate">{{ sale.customerName }}</span>
                    <span class="px-1.5 py-0.5 text-[9px] font-mono font-semibold bg-neutral-100 text-neutral-600 rounded-md shrink-0">
                      {{ sale.invoiceNo }}
                    </span>
                  </div>
                  <div class="text-[11px] text-neutral-500 truncate mt-0.5">
                    {{ sale.date }} • {{ sale.items.length }} {{ sale.items.length === 1 ? 'item' : 'items' }}
                    @if (sale.items[0]) {
                      <span> • {{ sale.items[0].productName }}</span>
                    }
                  </div>
                </div>
              </div>

              <div class="flex items-center space-x-1.5 shrink-0">
                <div class="text-right">
                  <div class="text-xs sm:text-sm font-extrabold text-neutral-950 tabular-nums">
                    ₹{{ sale.grandTotal | number:'1.0-0' }}
                  </div>
                  <div class="flex items-center justify-end space-x-1 mt-0.5">
                    <span [class]="getModeBadgeClass(sale.paymentMode)" class="px-1.5 py-0.5 text-[9px] font-bold rounded-full leading-none">
                      {{ sale.paymentMode }}
                    </span>
                  </div>
                </div>
                <span class="material-icons text-neutral-400 group-hover:text-amber-600 transition" [style.fontSize.px]="18">chevron_right</span>
              </div>
              </button>
            </div>
          }
        </div>
        <app-table-pagination
          class="mt-2 block lg:hidden"
          [page]="currentPage()"
          [pageSize]="pageSize()"
          [totalItems]="filteredSales().length"
          (pageChange)="currentPage.set($event)"
          (pageSizeChange)="onPageSizeChange($event)" />
      }

      <!-- Mobile Material 3 Floating Action Button (FAB) -->
      <div class="fixed bottom-[calc(3.75rem+env(safe-area-inset-bottom))] right-5 z-30 lg:hidden">
        <button
          type="button"
          (click)="isSaleModalOpen.set(true)"
          class="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-3 py-2 rounded-xl shadow-xl shadow-amber-500/30 flex items-center space-x-1.5 transition hover:scale-105 active:scale-95 cursor-pointer border border-amber-400/50">
          <span class="material-icons text-sm">add</span>
          <span class="text-[11px] font-bold tracking-wide">Add New Sale</span>
        </button>
      </div>

      <!-- Modals -->
      @if (isSaleModalOpen()) {
        <app-sale-modal (dismiss)="isSaleModalOpen.set(false)"></app-sale-modal>
      }

      @if (selectedInvoiceSale()) {
        <app-invoice-modal [sale]="selectedInvoiceSale()!" (dismiss)="selectedInvoiceSale.set(null)"></app-invoice-modal>
      }

      @if (exportInvoices().length > 0) {
        <section id="bulk-sales-print-root" aria-hidden="true">
          @for (sale of exportInvoices(); track sale.id) {
            <article class="bulk-invoice-page">
              <app-invoice-document [sale]="sale" />
            </article>
          }
        </section>
      }
    </div>
  `
})
export class Sales {
  readonly service = inject(JewelleryService);

  readonly paymentModes: ('All' | Sale['paymentMode'])[] = ['All', 'UPI', 'Cash', 'Card', 'Bank Transfer'];
  readonly selectedPaymentMode = signal<'All' | Sale['paymentMode']>('All');

  readonly searchQuery = this.service.salesSearchQuery;
  readonly isSaleModalOpen = signal<boolean>(false);
  readonly selectedInvoiceSale = signal<Sale | null>(null);
  readonly selectedSaleIds = signal<Set<string>>(new Set());
  readonly sortColumn = signal<SaleColumn>('invoice');
  readonly sortDirection = signal<SortDirection>('desc');
  readonly currentPage = signal(1);
  readonly pageSize = signal(25);
  readonly exportOpen = signal(false);
  readonly exportPeriod = signal<'month' | 'year'>('month');
  readonly exportMonth = signal(String(new Date().getMonth() + 1).padStart(2, '0'));
  readonly exportYear = signal(new Date().getFullYear());
  readonly months = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  readonly availableYears = computed(() => {
    const years = new Set(this.service.sales()
      .map(sale => sale.date.slice(0, 4))
      .filter(year => /^\d{4}$/.test(year)));
    years.add(String(this.exportYear()));
    return [...years].map(Number).sort((a, b) => b - a);
  });

  readonly exportSales = computed(() => {
    const year = String(this.exportYear());
    const period = this.exportPeriod() === 'month'
      ? `${year}-${this.exportMonth()}`
      : year;
    return this.service.sales()
      .filter(sale => {
        const saleDate = sale.date.slice(0, 10);
        return /^\d{4}-\d{2}-\d{2}$/.test(saleDate) && saleDate.startsWith(period);
      })
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) || a.invoiceNo.localeCompare(b.invoiceNo));
  });

  readonly exportPeriodLabel = computed(() => {
    if (this.exportPeriod() === 'year') return String(this.exportYear());
    return `${this.months[Number(this.exportMonth()) - 1].label} ${this.exportYear()}`;
  });

  readonly filteredSales = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const mode = this.selectedPaymentMode();
    const filtered = this.service.sales().filter(s => {
      if (mode !== 'All' && s.paymentMode !== mode) return false;
      return !q || (
        s.invoiceNo.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.customerPhone.toLowerCase().includes(q) ||
        s.paymentMode.toLowerCase().includes(q) ||
        s.items.some(
          item =>
            item.productName.toLowerCase().includes(q) ||
            item.productCode.toLowerCase().includes(q)
        )
      );
    });

    const column = this.sortColumn();
    const direction = this.sortDirection();
    return [...filtered].sort((a, b) => {
      let result: number;
      if (column === 'invoice') result = a.date.localeCompare(b.date) || a.invoiceNo.localeCompare(b.invoiceNo);
      else if (column === 'customer') result = a.customerName.localeCompare(b.customerName);
      else if (column === 'items') result = (a.items[0]?.productName ?? '').localeCompare(b.items[0]?.productName ?? '');
      else if (column === 'payment') result = a.paymentMode.localeCompare(b.paymentMode);
      else if (column === 'subtotal') result = a.subtotal - b.subtotal;
      else if (column === 'gst') result = a.gstAmount - b.gstAmount;
      else result = a.grandTotal - b.grandTotal;
      return direction === 'asc' ? result : -result;
    });
  });

  readonly visibleSales = computed(() =>
    paginateItems(this.filteredSales(), this.currentPage(), this.pageSize())
  );

  readonly selectedSales = computed(() => {
    const selectedIds = this.selectedSaleIds();
    return this.service.sales()
      .filter(sale => selectedIds.has(sale.id))
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) || a.invoiceNo.localeCompare(b.invoiceNo));
  });

  readonly allFilteredSalesSelected = computed(() => {
    const visibleSales = this.filteredSales();
    return visibleSales.length > 0 && visibleSales.every(sale => this.selectedSaleIds().has(sale.id));
  });

  readonly someFilteredSalesSelected = computed(() => {
    const visibleSales = this.filteredSales();
    return visibleSales.some(sale => this.selectedSaleIds().has(sale.id)) && !this.allFilteredSalesSelected();
  });

  readonly exportInvoices = computed(() =>
    this.selectedSales().length > 0 ? this.selectedSales() : this.exportSales()
  );

  readonly totalRevenue = computed(() =>
    this.filteredSales().reduce((sum, s) => sum + s.grandTotal, 0)
  );

  readonly totalGst = computed(() =>
    this.filteredSales().reduce((sum, s) => sum + s.gstAmount, 0)
  );

  readonly totalDiscounts = computed(() =>
    this.filteredSales().reduce((sum, s) => sum + s.discountTotal, 0)
  );

  onSearchInput(event: Event) {
    const input = event.target as HTMLInputElement | null;
    this.searchQuery.set(input?.value ?? '');
    this.currentPage.set(1);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.currentPage.set(1);
  }

  toggleSort(column: SaleColumn): void {
    if (this.sortColumn() === column) {
      this.sortDirection.update(direction => direction === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
    this.currentPage.set(1);
  }

  sortIndicator(column: SaleColumn): string {
    if (this.sortColumn() !== column) return '';
    return this.sortDirection() === 'asc' ? '↑' : '↓';
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
    this.currentPage.set(1);
  }

  onExportPeriodChange(event: Event) {
    const value = (event.target as HTMLSelectElement | null)?.value;
    if (value === 'month' || value === 'year') this.exportPeriod.set(value);
  }

  toggleExport() {
    this.exportOpen.update(open => !open);
  }

  onExportMonthChange(event: Event) {
    const value = (event.target as HTMLSelectElement | null)?.value;
    if (value && this.months.some(month => month.value === value)) this.exportMonth.set(value);
  }

  onExportYearChange(event: Event) {
    const value = Number((event.target as HTMLSelectElement | null)?.value);
    if (Number.isInteger(value) && this.availableYears().includes(value)) this.exportYear.set(value);
  }

  onSaleSelectionChange(saleId: string, event: Event) {
    const checked = (event.target as HTMLInputElement | null)?.checked ?? false;
    this.selectedSaleIds.update(selectedIds => {
      const next = new Set(selectedIds);
      if (checked) next.add(saleId);
      else next.delete(saleId);
      return next;
    });
  }

  toggleAllFilteredSales(event: Event) {
    const checked = (event.target as HTMLInputElement | null)?.checked ?? false;
    const visibleSales = this.filteredSales();
    this.selectedSaleIds.update(selectedIds => {
      const next = new Set(selectedIds);
      for (const sale of visibleSales) {
        if (checked) next.add(sale.id);
        else next.delete(sale.id);
      }
      return next;
    });
  }

  clearSaleSelection() {
    this.selectedSaleIds.set(new Set());
  }

  printBulkInvoices() {
    const sales = this.exportInvoices();
    if (sales.length === 0) return;

    const printRoot = document.getElementById('bulk-sales-print-root');
    const invoiceCount = printRoot?.querySelectorAll('.bulk-invoice-page').length ?? 0;
    if (!printRoot || invoiceCount !== sales.length) {
      this.service.showToast('Unable to prepare all invoices for printing. Please try again.', 'error');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      this.service.showToast('Allow pop-ups to print the bulk invoices.', 'error');
      return;
    }

    const printDocument = printWindow.document;
    const base = printDocument.createElement('base');
    base.href = document.baseURI;
    printDocument.head.append(base);
    printDocument.documentElement.setAttribute(
      'data-theme',
      document.documentElement.getAttribute('data-theme') ?? 'light'
    );

    for (const style of document.head.querySelectorAll('link[rel="stylesheet"], style')) {
      const copy = style.cloneNode(true);
      if (style instanceof HTMLLinkElement && copy instanceof HTMLLinkElement) copy.href = style.href;
      printDocument.head.append(copy);
    }

    const period = this.exportPeriod() === 'month'
      ? `${this.months[Number(this.exportMonth()) - 1].label} ${this.exportYear()}`
      : String(this.exportYear());
    printDocument.title = `Sales Invoices ${period}`;
    printDocument.body.replaceChildren(printRoot.cloneNode(true));

    const stylesheets = [...printDocument.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')];
    const stylesLoaded = Promise.all(stylesheets.map(link => {
      if (link.sheet) return Promise.resolve();
      return new Promise<void>((resolve, reject) => {
        link.addEventListener('load', () => resolve(), { once: true });
        link.addEventListener('error', () => reject(new Error(`Failed to load print stylesheet: ${link.href}`)), { once: true });
      });
    }));

    printWindow.addEventListener('afterprint', () => printWindow.close(), { once: true });
    void stylesLoaded.then(() => {
      printWindow.focus();
      printWindow.print();
    }, () => {
      printWindow.close();
      this.service.showToast('Unable to load invoice print styles. Please try again.', 'error');
    });
  }

  getModeIcon(mode: Sale['paymentMode']): string {
    switch (mode) {
      case 'UPI':
        return 'qr_code_2';
      case 'Card':
        return 'credit_card';
      case 'Bank Transfer':
        return 'account_balance';
      default:
        return 'payments';
    }
  }

  getModeIconClass(mode: Sale['paymentMode']): string {
    switch (mode) {
      case 'UPI':
        return 'bg-indigo-50 text-indigo-600 border-indigo-200/70';
      case 'Card':
        return 'bg-amber-50 text-amber-600 border-amber-200/70';
      case 'Bank Transfer':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-emerald-50 text-emerald-600 border-emerald-200/70';
    }
  }

  getModeBadgeClass(mode: Sale['paymentMode']): string {
    switch (mode) {
      case 'UPI':
        return 'bg-indigo-50 text-indigo-700';
      case 'Card':
        return 'bg-amber-100 text-amber-800';
      case 'Bank Transfer':
        return 'bg-slate-100 text-slate-700';
      default:
        return 'bg-emerald-50 text-emerald-700';
    }
  }

  openInvoice(sale: Sale) {
    this.selectedInvoiceSale.set(sale);
  }
}
