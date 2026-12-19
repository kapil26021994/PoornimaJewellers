import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-more',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6 pb-20">
      <div class="bg-white p-5 rounded-2xl shadow-sm border border-neutral-200">
        <h2 class="text-xl font-bold text-neutral-900 tracking-tight">More Management Tools</h2>
        <p class="text-xs text-neutral-500">Access purchases, suppliers, expenses, financial reports and settings</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">


        <!-- Digital Product Catalog -->
        <button (click)="navigateTo('catalog')" type="button" class="bg-neutral-900 text-white p-5 rounded-2xl border border-amber-500/35 hover:border-amber-400 transition flex items-center justify-between text-left group cursor-pointer sm:col-span-2 shadow-sm">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-500 text-neutral-950 flex items-center justify-center group-hover:scale-110 transition">
              <span class="material-icons text-2xl">menu_book</span>
            </div>
            <div>
              <h4 class="font-bold text-white text-base">Digital Product Catalog</h4>
              <p class="text-xs text-amber-300/90">Customer lookbook with price toggle, shortlist & WhatsApp sharing</p>
            </div>
          </div>
          <span class="material-icons text-amber-400 group-hover:translate-x-1 transition">chevron_right</span>
        </button>

        <!-- Girwa (गिरवी बही-खाता) / Gold & Silver Pawn Ledger -->
        <button (click)="navigateTo('girwa')" type="button" class="bg-amber-500/10 hover:bg-amber-500/15 text-neutral-950 p-5 rounded-2xl border-2 border-amber-500/40 hover:border-amber-500 transition flex items-center justify-between text-left group cursor-pointer sm:col-span-2 shadow-sm">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-500 text-neutral-950 flex items-center justify-center group-hover:scale-110 transition shadow-md shadow-amber-500/25">
              <span class="material-icons text-2xl">account_balance_wallet</span>
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h4 class="font-bold text-neutral-900 text-base">Girwa Ledger (गिरवी बही-खाता)</h4>
                <span class="px-1.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">New Module</span>
              </div>
              <p class="text-xs text-neutral-600">Customer pawn pledge, gold/silver collateral, monthly interest & Girvi Parcha slips</p>
            </div>
          </div>
          <span class="material-icons text-amber-600 group-hover:translate-x-1 transition text-2xl">chevron_right</span>
        </button>

        <!-- Item Categories -->
        <button (click)="navigateTo('item-category')" type="button" class="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-amber-500/50 transition flex items-center justify-between text-left group cursor-pointer sm:col-span-2">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
              <span class="material-icons text-2xl">category</span>
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h4 class="font-bold text-neutral-900 text-base">Item Categories (आइटम श्रेणियाँ)</h4>
                <span class="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">Gold & Silver</span>
              </div>
              <p class="text-xs text-neutral-500">Full CRUD checklist for Gold & Silver jewellery item categories</p>
            </div>
          </div>
          <span class="material-icons text-neutral-400 group-hover:translate-x-1 transition">chevron_right</span>
        </button>

        <!-- Purchases -->
        <button (click)="navigateTo('purchases')" type="button" class="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-amber-500/50 transition flex items-center justify-between text-left group cursor-pointer">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
              <span class="material-icons text-2xl">local_shipping</span>
            </div>
            <div>
              <h4 class="font-bold text-neutral-900 text-base">Bullion Purchases</h4>
              <p class="text-xs text-neutral-500">Wholesale stock inflows & supplier orders</p>
            </div>
          </div>
          <span class="material-icons text-neutral-400 group-hover:translate-x-1 transition">chevron_right</span>
        </button>

        <!-- Suppliers -->
        <button (click)="navigateTo('suppliers')" class="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-amber-500/50 transition flex items-center justify-between text-left group cursor-pointer">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
              <span class="material-icons text-2xl">factory</span>
            </div>
            <div>
              <h4 class="font-bold text-neutral-900 text-base">Suppliers Directory</h4>
              <p class="text-xs text-neutral-500">Certified refiners and credit ledgers</p>
            </div>
          </div>
          <span class="material-icons text-neutral-400 group-hover:translate-x-1 transition">chevron_right</span>
        </button>

        <!-- Expenses -->
        <button (click)="navigateTo('expenses')" class="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-amber-500/50 transition flex items-center justify-between text-left group cursor-pointer">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
              <span class="material-icons text-2xl">receipt</span>
            </div>
            <div>
              <h4 class="font-bold text-neutral-900 text-base">Shop Expenses</h4>
              <p class="text-xs text-neutral-500">Rent, salaries & hallmarking testing fees</p>
            </div>
          </div>
          <span class="material-icons text-neutral-400 group-hover:translate-x-1 transition">chevron_right</span>
        </button>

        <!-- Reports -->
        <button (click)="navigateTo('reports')" class="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-amber-500/50 transition flex items-center justify-between text-left group cursor-pointer">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
              <span class="material-icons text-2xl">bar_chart</span>
            </div>
            <div>
              <h4 class="font-bold text-neutral-900 text-base">Business Reports</h4>
              <p class="text-xs text-neutral-500">Stock valuation, sales & P&L statements</p>
            </div>
          </div>
          <span class="material-icons text-neutral-400 group-hover:translate-x-1 transition">chevron_right</span>
        </button>

        <!-- Settings -->
        <button (click)="navigateTo('settings')" class="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-amber-500/50 transition flex items-center justify-between text-left group cursor-pointer sm:col-span-2">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
              <span class="material-icons text-2xl">settings</span>
            </div>
            <div>
              <h4 class="font-bold text-neutral-900 text-base">Shop Settings</h4>
              <p class="text-xs text-neutral-500">Store profile, live gold rates & tax configuration</p>
            </div>
          </div>
          <span class="material-icons text-neutral-400 group-hover:translate-x-1 transition">chevron_right</span>
        </button>
      </div>
    </div>
  `
})
export class More {
  private readonly router = inject(Router);

  navigateTo(route: string) {
    void this.router.navigate([route], { queryParams: { from: 'more' } });
  }
}
