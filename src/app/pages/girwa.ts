import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JewelleryService } from '../services/jewellery.service';
import { GirwaRecord } from '../models/jewellery.model';
import { GirwaModal } from './girwa-modal';
import { GirwaReceiptModal } from './girwa-receipt-modal';
import { GirwaInterestModal } from './girwa-interest-modal';
import { TablePagination } from '../components/table-pagination';
import { paginateItems } from '../utils/table';

type GirwaSortColumn = 'entry' | 'customer' | 'collateral' | 'principal' | 'interest' | 'settlement' | 'status';
type SortDirection = 'asc' | 'desc';

type GirwaCustomerPreset = Pick<GirwaRecord, 'customerId' | 'customerName' | 'customerPhone' | 'customerAddress'>;

interface GirwaCustomerGroup {
  key: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  records: GirwaRecord[];
  activeCount: number;
  releasedCount: number;
  defaultedCount: number;
  totalPrincipal: number;
  totalItemCount: number;
  totalGrossWeight: number;
  totalNetWeight: number;
  totalValuation: number;
  totalInterestPaid: number;
  totalOutstanding: number;
}

@Component({
  selector: 'app-girwa',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, GirwaModal, GirwaReceiptModal, GirwaInterestModal, TablePagination],
  template: `
    <div class="space-y-5 pb-20">
      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <!-- Active Girwa Count -->
        <div class="bg-white p-3.5 sm:p-4 rounded-xl border border-neutral-200 shadow-xs">
          <div class="flex items-center justify-between text-neutral-500 mb-1">
            <span class="text-[11px] font-semibold">Active Loans (सक्रिय)</span>
            <span class="material-icons text-amber-500 text-base">lock</span>
          </div>
          <div class="text-xl sm:text-2xl font-extrabold text-neutral-900 tabular-nums">
            {{ service.totalActiveGirwaCount() }}
          </div>
          <div class="text-[10px] text-neutral-400 mt-0.5">Pawn accounts open</div>
        </div>

        <!-- Total Disbursed Loan -->
        <div class="bg-white p-3.5 sm:p-4 rounded-xl border border-neutral-200 shadow-xs">
          <div class="flex items-center justify-between text-neutral-500 mb-1">
            <span class="text-[11px] font-semibold">Total Loan Disbursed</span>
            <span class="material-icons text-amber-600 text-base">currency_rupee</span>
          </div>
          <div class="text-xl sm:text-2xl font-extrabold text-neutral-900 tabular-nums">
            ₹{{ service.totalActiveGirwaLoan() | number:'1.0-0' }}
          </div>
          <div class="text-[10px] text-neutral-400 mt-0.5">Active principal lent</div>
        </div>

        <!-- Collateral Gold Weight -->
        <div class="bg-white p-3.5 sm:p-4 rounded-xl border border-neutral-200 shadow-xs">
          <div class="flex items-center justify-between text-neutral-500 mb-1">
            <span class="text-[11px] font-semibold">Pledged Gold Metal</span>
            <span class="material-icons text-amber-500 text-base">diamond</span>
          </div>
          <div class="text-xl sm:text-2xl font-extrabold text-amber-800 tabular-nums">
            {{ service.totalActiveGirwaGoldWeight() | number:'1.2-3' }}g
          </div>
          <div class="text-[10px] text-neutral-400 mt-0.5">Net gold weight in vault</div>
        </div>

        <!-- Collateral Silver Weight -->
        <div class="bg-white p-3.5 sm:p-4 rounded-xl border border-neutral-200 shadow-xs">
          <div class="flex items-center justify-between text-neutral-500 mb-1">
            <span class="text-[11px] font-semibold">Pledged Silver Metal</span>
            <span class="material-icons text-slate-400 text-base">filter_vintage</span>
          </div>
          <div class="text-xl sm:text-2xl font-extrabold text-slate-800 tabular-nums">
            {{ service.totalActiveGirwaSilverWeight() | number:'1.2-3' }}g
          </div>
          <div class="text-[10px] text-neutral-400 mt-0.5">Net silver weight in vault</div>
        </div>

        <!-- Monthly Interest Income -->
        <div class="bg-neutral-900 text-white p-3.5 sm:p-4 rounded-xl border border-neutral-800 shadow-xs col-span-2 lg:col-span-1">
          <div class="flex items-center justify-between text-amber-400 mb-1">
            <span class="text-[11px] font-semibold">Monthly Interest</span>
            <span class="material-icons text-amber-400 text-base">trending_up</span>
          </div>
          <div class="text-xl sm:text-2xl font-extrabold text-amber-300 tabular-nums">
            ₹{{ service.totalGirwaMonthlyInterest() | number:'1.0-0' }}
          </div>
          <div class="text-[10px] text-neutral-400 mt-0.5">Per month interest revenue</div>
        </div>
      </div>

      <!-- Search & Filters Bar -->
      <div class="bg-white p-3 sm:p-4 rounded-2xl border border-neutral-200 shadow-xs flex flex-wrap items-center gap-2.5 text-xs">
        <!-- Search Input -->
        <div class="flex h-9 w-full sm:w-72 xl:w-80 shrink-0 items-center overflow-hidden rounded-lg border border-neutral-300 bg-white px-2.5 focus-within:border-amber-500 focus-within:ring-1 focus-within:ring-amber-500 transition">
          <span class="material-icons text-neutral-400 shrink-0 pointer-events-none leading-none" [style.fontSize.px]="16">search</span>
          <input
            type="text"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            placeholder="Search name, phone, girwa #, locker..."
            aria-label="Search Girwa records"
            class="flex-1 min-w-0 bg-transparent border-0 text-xs text-neutral-900 placeholder-neutral-400 outline-none focus:ring-0" />
          @if (searchQuery()) {
            <button
              type="button"
              (click)="searchQuery.set('')"
              class="shrink-0 flex items-center text-neutral-400 hover:text-neutral-600 cursor-pointer"
              aria-label="Clear search">
              <span class="material-icons leading-none" [style.fontSize.px]="15">close</span>
            </button>
          }
        </div>

        <!-- Status Filter Tabs -->
        <div class="flex max-w-full flex-wrap items-center rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 sm:h-9 sm:flex-nowrap shrink-0 xl:ml-auto">
          <button
            type="button"
            (click)="setStatusFilter('ALL')"
            [class]="selectedStatus() === 'ALL' ? 'bg-white shadow-xs font-bold text-neutral-900' : 'text-neutral-600'"
            class="h-8 px-2.5 rounded-md transition cursor-pointer text-[11px] whitespace-nowrap inline-flex items-center">
            All ({{ service.girwa().length }})
          </button>
          <button
            type="button"
            (click)="setStatusFilter('Active')"
            [class]="selectedStatus() === 'Active' ? 'bg-emerald-600 text-white font-bold shadow-xs' : 'text-neutral-600'"
            class="h-8 px-2.5 rounded-md transition cursor-pointer text-[11px] whitespace-nowrap inline-flex items-center">
            Active ({{ service.totalActiveGirwaCount() }})
          </button>
          <button
            type="button"
            (click)="setStatusFilter('Released')"
            [class]="selectedStatus() === 'Released' ? 'bg-blue-600 text-white font-bold shadow-xs' : 'text-neutral-600'"
            class="h-8 px-2.5 rounded-md transition cursor-pointer text-[11px] whitespace-nowrap inline-flex items-center">
            Released ({{ releasedGirwaCount() }})
          </button>
          <button
            type="button"
            (click)="setStatusFilter('Defaulted')"
            [class]="selectedStatus() === 'Defaulted' ? 'bg-rose-600 text-white font-bold shadow-xs' : 'text-neutral-600'"
            class="h-8 px-2.5 rounded-md transition cursor-pointer text-[11px] whitespace-nowrap inline-flex items-center">
            Defaulted ({{ defaultedGirwaCount() }})
          </button>
        </div>

        <!-- Metal Filter -->
        <select
          [value]="selectedMetal()"
          (change)="onMetalFilterChange($event)"
          aria-label="Filter by metal"
          class="h-9 flex-1 sm:flex-none px-3 rounded-lg border border-neutral-300 text-xs bg-white text-neutral-700 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 shrink-0">
          <option value="ALL">All Metals (सोना/चांदी)</option>
          <option value="GOLD">Gold Only (सोना)</option>
          <option value="SILVER">Silver Only (चांदी)</option>
        </select>

        <!-- New Girwa Entry Button -->
        <button
          (click)="openCreateModal()"
          type="button"
          class="h-9 w-full sm:w-auto px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-amber-500/25 active:scale-95 whitespace-nowrap shrink-0">
          <span class="material-icons text-base">add</span>
          <span>New Girwa Entry</span>
        </button>
        <button
          (click)="openDeleteSelectedConfirmation()"
          type="button"
          [disabled]="selectedCustomerGroupKeys().size === 0"
          class="h-9 w-full sm:w-auto px-3.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs transition inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0">
          <span class="material-icons text-base">delete</span>
          <span>Delete Selected ({{ selectedCustomerGroupKeys().size }})</span>
        </button>

        @if (searchQuery() || selectedStatus() !== 'ALL' || selectedMetal() !== 'ALL') {
          <button type="button" (click)="clearFilters()"
            class="h-9 inline-flex items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold text-neutral-500 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer whitespace-nowrap shrink-0">
            <span class="material-icons text-sm">filter_alt_off</span>
            Clear
          </button>
        }
      </div>

      <!-- Girwa Records List -->
      @if (filteredRecords().length === 0) {
        <div class="bg-white p-10 rounded-2xl border border-neutral-200 text-center space-y-3">
          <div class="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <span class="material-icons text-3xl">account_balance_wallet</span>
          </div>
          <div>
            <h3 class="font-bold text-neutral-900 text-base">No Girwa records found</h3>
            <p class="text-xs text-neutral-500 max-w-md mx-auto mt-1">
              @if (searchQuery() || selectedStatus() !== 'ALL' || selectedMetal() !== 'ALL') {
                Try adjusting your search criteria or filter options to find records.
              } @else {
                Record your first customer pawn pledge against gold or silver ornaments to start tracking interest and collateral.
              }
            </p>
          </div>
          <button
            type="button"
            (click)="openCreateModal()"
            class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs inline-flex items-center space-x-1 cursor-pointer">
            <span class="material-icons text-sm">add</span>
            <span>Create New Girwa</span>
          </button>
        </div>
      } @else {
        <section class="hidden overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs lg:block">
          <div class="grid grid-cols-[minmax(0,1.15fr)_minmax(320px,0.95fr)] gap-3 p-3">
            <div class="min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white">
              <div class="overflow-x-auto">
                <table aria-label="Girwa customer list" class="w-full text-left border-collapse">
                  <thead>
                    <tr class="border-b border-neutral-200 bg-neutral-50 text-[9px] font-bold uppercase tracking-wider text-neutral-500">
                      <th scope="col" class="w-8 px-2 py-2">
                        <input
                          type="checkbox"
                          [checked]="allVisibleCustomerGroupsSelected()"
                          [indeterminate]="someVisibleCustomerGroupsSelected()"
                          (change)="toggleAllVisibleCustomerGroups($event)"
                          class="h-3.5 w-3.5 accent-amber-500"
                          aria-label="Select all visible Girwa customers" />
                      </th>
                      <th scope="col" class="px-2 py-2"><button type="button" (click)="toggleSort('entry')" class="cursor-pointer">Girwa ID {{ sortIndicator('entry') }}</button></th>
                      <th scope="col" class="px-2 py-2"><button type="button" (click)="toggleSort('customer')" class="cursor-pointer">Customer {{ sortIndicator('customer') }}</button></th>
                      <th scope="col" class="px-2 py-2">Date</th>
                      <th scope="col" class="px-2 py-2 text-right"><button type="button" (click)="toggleSort('collateral')" class="cursor-pointer">Net Wt {{ sortIndicator('collateral') }}</button></th>
                      <th scope="col" class="px-2 py-2 text-right">Principal</th>
                      <th scope="col" class="px-2 py-2 text-right">Remaining</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-neutral-100 text-[10px]">
                    @for (group of visibleCustomerGroups(); track group.key) {
                      <tr
                        (click)="selectCustomerGroupForDetails(group.key)"
                        [class.bg-rose-50]="selectedCustomerGroupForDetails()?.key === group.key"
                        class="cursor-pointer transition-colors hover:bg-rose-50/70">
                        <td class="px-2 py-2.5" (click)="$event.stopPropagation()">
                          <input
                            type="checkbox"
                            [checked]="selectedCustomerGroupKeys().has(group.key)"
                            (change)="onCustomerGroupSelectionChange(group.key, $event)"
                            class="h-3.5 w-3.5 accent-amber-500"
                            [attr.aria-label]="'Select Girwa customer ' + group.customerName" />
                        </td>
                        <td class="whitespace-nowrap px-2 py-2.5">
                          <button type="button" (click)="selectCustomerGroupForDetails(group.key)"
                            class="font-mono font-bold text-rose-800 hover:underline">
                            {{ group.records[0].girwaNo }}
                          </button>
                        </td>
                        <td class="min-w-32 px-2 py-2.5">
                          <div class="truncate font-semibold text-neutral-900">{{ group.customerName }}</div>
                          <div class="mt-0.5 truncate text-[9px] text-neutral-500">{{ group.customerPhone }}</div>
                        </td>
                        <td class="whitespace-nowrap px-2 py-2.5 text-[9px] text-neutral-600">
                          {{ group.records[0].startDate }}
                        </td>
                        <td class="whitespace-nowrap px-2 py-2.5 text-right font-semibold tabular-nums text-neutral-700">
                          {{ group.totalNetWeight | number:'1.2-3' }}g
                        </td>
                        <td class="whitespace-nowrap px-2 py-2.5 text-right font-semibold tabular-nums text-neutral-800">
                          ₹{{ group.totalPrincipal | number:'1.0-0' }}
                        </td>
                        <td class="whitespace-nowrap px-2 py-2.5 text-right font-bold tabular-nums text-rose-800">
                          ₹{{ group.totalOutstanding | number:'1.0-0' }}
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <aside class="min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white">
              @if (selectedCustomerGroupForDetails(); as group) {
                <div class="flex items-start justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-3">
                  <div class="min-w-0">
                    <div class="font-mono text-[10px] font-bold text-rose-800">{{ group.records[0].girwaNo }}</div>
                    <h4 class="truncate text-sm font-extrabold text-neutral-900">{{ group.customerName }}</h4>
                    <div class="mt-0.5 text-[10px] text-neutral-500">{{ group.customerPhone }}</div>
                  </div>
                  <button type="button" (click)="addGirwaForCustomer(group)"
                    class="inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-rose-800 px-2.5 text-[10px] font-bold text-white transition hover:bg-rose-900 cursor-pointer">
                    <span class="material-icons text-sm">add</span>
                    Add Pledge
                  </button>
                </div>
                <div class="max-h-[540px] space-y-2 overflow-y-auto bg-rose-50/30 p-3">
                  @for (record of group.records; track record.id) {
                    @let fin = service.calculateGirwaFinancials(record);
                    <section class="rounded-lg border border-rose-100 bg-white p-3 shadow-sm">
                      <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                          <div class="font-mono text-[10px] font-bold text-rose-800">{{ record.girwaNo }}</div>
                          <div class="mt-0.5 text-[10px] font-semibold text-neutral-800">{{ record.items.length }} Collateral Item(s)</div>
                          <div class="mt-0.5 text-[9px] text-neutral-500">{{ record.totalGrossWeight | number:'1.2-3' }}g gross · {{ record.totalNetWeight | number:'1.2-3' }}g net · Est. Value ₹{{ record.totalValuation | number:'1.0-0' }}</div>
                        </div>
                        <span [class]="record.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : record.status === 'Released' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'"
                          class="shrink-0 rounded-full px-2 py-1 text-[9px] font-bold">{{ record.status }}</span>
                      </div>
                      <div class="mt-2 grid grid-cols-3 gap-2 rounded-md bg-neutral-100 p-2 text-[9px]">
                        <div>
                          <div class="text-neutral-500">Principal</div>
                          <div class="mt-0.5 font-bold tabular-nums text-neutral-900">₹{{ record.loanAmount | number:'1.0-0' }}</div>
                        </div>
                        <div>
                          <div class="text-neutral-500">Rate / Paid</div>
                          <div class="mt-0.5 font-bold tabular-nums text-neutral-900">{{ record.interestRateMonthly }}% / ₹{{ fin.totalInterestPaid | number:'1.0-0' }}</div>
                        </div>
                        <div>
                          <div class="text-neutral-500">Settlement</div>
                          <div class="mt-0.5 font-bold tabular-nums text-rose-800">₹{{ (record.status === 'Released' ? record.loanAmount : fin.totalPayableToRelease) | number:'1.0-0' }}</div>
                        </div>
                      </div>
                      <div class="mt-2 flex items-center gap-1 border-t border-neutral-100 pt-2">
                        <button type="button" (click)="openInterestModal(record)"
                          class="flex h-7 flex-1 items-center justify-center gap-1 rounded-md bg-rose-900 px-2 text-[9px] font-bold text-white hover:bg-rose-950 cursor-pointer">
                          <span class="material-icons text-xs">payments</span>
                          Record Payment
                        </button>
                        <button type="button" (click)="openReceipt(record)" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer" title="Receipt"><span class="material-icons text-sm">receipt_long</span></button>
                        <button type="button" (click)="selectedRecordForDetails.set(record)" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer" title="Details"><span class="material-icons text-sm">info</span></button>
                        <button type="button" (click)="openEditModal(record)" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer" title="Edit"><span class="material-icons text-sm">edit</span></button>
                        <button type="button" (click)="deleteRecord(record)" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-rose-100 text-rose-800 hover:bg-rose-200 cursor-pointer" title="Delete"><span class="material-icons text-sm">delete</span></button>
                      </div>
                    </section>
                  }
                </div>
              } @else {
                <div class="flex h-full min-h-48 items-center justify-center p-6 text-center text-xs text-neutral-500">
                  Select a customer to view pledge details.
                </div>
              }
            </aside>
          </div>
        </section>
        <div class="space-y-3 lg:hidden">
          <section class="overflow-hidden rounded-xl border border-neutral-200 bg-white">
            <div class="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-2.5">
              <div>
                <h3 class="text-sm font-extrabold text-neutral-900">Girwa Customers</h3>
                <p class="text-xs text-neutral-500">{{ customerGroups().length }} customers · {{ filteredRecords().length }} pledges</p>
              </div>
              <label class="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-neutral-600">
                <input
                  type="checkbox"
                  [checked]="allVisibleCustomerGroupsSelected()"
                  [indeterminate]="someVisibleCustomerGroupsSelected()"
                  (change)="toggleAllVisibleCustomerGroups($event)"
                  class="h-4 w-4 accent-amber-500"
                  aria-label="Select all visible Girwa customers" />
                Select all
              </label>
            </div>
            <div class="divide-y divide-neutral-100">
              @for (group of visibleCustomerGroups(); track group.key) {
                <div [class.bg-rose-50]="selectedCustomerGroupForDetails()?.key === group.key">
                  <div class="flex items-start gap-2 px-3 py-3">
                    <input
                      type="checkbox"
                      [checked]="selectedCustomerGroupKeys().has(group.key)"
                      (change)="onCustomerGroupSelectionChange(group.key, $event)"
                      class="mt-2 h-4 w-4 shrink-0 accent-amber-500"
                      [attr.aria-label]="'Select Girwa customer ' + group.customerName" />
                    <button type="button" (click)="openMobileCustomerGroupDetails(group.key)"
                      class="min-w-0 flex-1 text-left">
                      <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                          <div class="font-mono text-xs font-bold text-rose-800">{{ group.records[0].girwaNo }}</div>
                          <div class="mt-0.5 truncate text-sm font-bold text-neutral-900">{{ group.customerName }}</div>
                          <div class="mt-0.5 truncate text-xs text-neutral-500">{{ group.customerPhone }}</div>
                          <div class="mt-1 text-xs text-neutral-500">Date: {{ group.records[0].startDate }}</div>
                        </div>
                        <div class="shrink-0 text-right">
                          <div class="text-sm font-extrabold tabular-nums text-rose-800">₹{{ group.totalOutstanding | number:'1.0-0' }}</div>
                          <div class="mt-0.5 text-[11px] font-semibold text-neutral-500">Remaining</div>
                        </div>
                      </div>
                      <div class="mt-2 flex items-center justify-between gap-2 border-t border-neutral-100 pt-2 text-xs">
                        <span class="text-neutral-600">Net {{ group.totalNetWeight | number:'1.2-3' }}g</span>
                        <span class="font-semibold tabular-nums text-neutral-800">Principal ₹{{ group.totalPrincipal | number:'1.0-0' }}</span>
                      </div>
                    </button>
                  </div>
                </div>
              }
            </div>
          </section>

          @if (isMobileCustomerDetailsOpen()) {
            @if (selectedCustomerGroupForDetails(); as group) {
              <div class="fixed inset-0 z-[40] flex items-center justify-center p-4 lg:hidden">
                <button type="button" (click)="closeMobileCustomerDetails()"
                  class="absolute inset-0 bg-black/55"
                  aria-label="Close Girwa customer details"></button>
                <section role="dialog" aria-modal="true" aria-labelledby="mobile-girwa-details-title"
                  class="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                  <div class="shrink-0 border-b border-neutral-200 bg-neutral-50 px-3 pb-3 pt-2">
                    <div class="flex items-start justify-between gap-2">
                      <div class="min-w-0">
                        <div class="font-mono text-xs font-bold text-rose-800">{{ group.records[0].girwaNo }}</div>
                        <h4 id="mobile-girwa-details-title" class="truncate text-base font-extrabold text-neutral-900">{{ group.customerName }}</h4>
                        <div class="mt-0.5 text-xs text-neutral-500">{{ group.customerPhone }}</div>
                      </div>
                      <div class="flex shrink-0 items-center gap-1.5">
                        <button type="button" (click)="addGirwaForCustomer(group)"
                          class="inline-flex h-9 items-center gap-1 rounded-md bg-rose-800 px-2.5 text-xs font-bold text-white hover:bg-rose-900 cursor-pointer">
                          <span class="material-icons text-base">add</span>
                          Add Pledge
                        </button>
                        <button type="button" (click)="closeMobileCustomerDetails()"
                          class="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                          aria-label="Close details">
                          <span class="material-icons text-lg">close</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="min-h-0 flex-1 space-y-2 overflow-y-auto bg-rose-50/30 p-3">
                    @for (record of group.records; track record.id) {
                      @let fin = service.calculateGirwaFinancials(record);
                      <section class="rounded-lg border border-rose-100 bg-white p-3 shadow-sm">
                        <div class="flex items-start justify-between gap-2">
                          <div class="min-w-0">
                            <div class="font-mono text-xs font-bold text-rose-800">{{ record.girwaNo }}</div>
                            <div class="mt-0.5 text-sm font-semibold text-neutral-800">{{ record.items.length }} Collateral Item(s)</div>
                            <div class="mt-1 text-xs text-neutral-600">Est. Value ₹{{ record.totalValuation | number:'1.0-0' }}</div>
                          </div>
                          <span [class]="record.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : record.status === 'Released' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'"
                            class="shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-bold">{{ record.status }}</span>
                        </div>
                        <div class="mt-2 rounded-md bg-neutral-100 px-2">
                          <div class="grid grid-cols-3 gap-x-1 border-b border-neutral-300 py-2">
                            <div class="whitespace-nowrap text-xs text-neutral-700">
                              <div>Gross Wt</div>
                              <div class="mt-1 text-sm font-bold tabular-nums text-neutral-900">{{ record.totalGrossWeight | number:'1.2-3' }}g</div>
                            </div>
                            <div class="whitespace-nowrap text-xs text-neutral-700">
                              <div>Net Wt</div>
                              <div class="mt-1 text-sm font-bold tabular-nums text-neutral-900">{{ record.totalNetWeight | number:'1.2-3' }}g</div>
                            </div>
                            <div class="whitespace-nowrap text-xs text-neutral-700">
                              <div>Date</div>
                              <div class="mt-1 text-sm font-bold text-neutral-900">{{ record.startDate }}</div>
                            </div>
                          </div>
                          <div class="grid grid-cols-3 gap-x-1 border-b border-neutral-300 py-2">
                            <div class="whitespace-nowrap text-xs text-neutral-700">
                              <div>Rate</div>
                              <div class="mt-1 text-sm font-bold text-neutral-900">{{ record.interestRateMonthly }}%</div>
                            </div>
                            <div class="whitespace-nowrap text-xs text-neutral-700">
                              <div>Principal</div>
                              <div class="mt-1 text-sm font-bold tabular-nums text-neutral-900">₹{{ record.loanAmount | number:'1.0-0' }}</div>
                            </div>
                            <div class="whitespace-nowrap text-xs text-neutral-700">
                              <div>Paid</div>
                              <div class="mt-1 text-sm font-bold tabular-nums text-neutral-900">₹{{ fin.totalInterestPaid | number:'1.0-0' }}</div>
                            </div>
                          </div>
                          <div class="grid grid-cols-3 gap-x-1 border-b border-neutral-300 py-2">
                            <div class="whitespace-nowrap text-xs text-neutral-700">Settle <span class="font-bold tabular-nums text-rose-800">₹{{ (record.status === 'Released' ? record.loanAmount : fin.totalPayableToRelease) | number:'1.0-0' }}</span></div>
                            <div></div>
                            <div></div>
                          </div>
                        </div>
                        <div class="mt-2 flex items-center gap-1 border-t border-neutral-100 pt-2">
                          <button type="button" (click)="openInterestModal(record)"
                            class="flex h-10 flex-1 items-center justify-center gap-1 rounded-md bg-rose-900 px-2 text-xs font-bold text-white hover:bg-rose-950 cursor-pointer">
                            <span class="material-icons text-base">payments</span>
                            Record Payment
                          </button>
                          <button type="button" (click)="openReceipt(record)" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer" title="Receipt"><span class="material-icons text-sm">receipt_long</span></button>
                          <button type="button" (click)="selectedRecordForDetails.set(record)" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer" title="Details"><span class="material-icons text-sm">info</span></button>
                          <button type="button" (click)="openEditModal(record)" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer" title="Edit"><span class="material-icons text-sm">edit</span></button>
                          <button type="button" (click)="deleteRecord(record)" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-rose-100 text-rose-800 hover:bg-rose-200 cursor-pointer" title="Delete"><span class="material-icons text-sm">delete</span></button>
                        </div>
                      </section>
                    }
                  </div>
                </section>
              </div>
            }
          }
        </div>
        <app-table-pagination
          class="mt-2 block"
          [page]="currentPage()"
          [pageSize]="pageSize()"
          [totalItems]="customerGroups().length"
          (pageChange)="currentPage.set($event)"
          (pageSizeChange)="onPageSizeChange($event)" />
      }
    </div>

    <!-- Modals -->
    @if (isCreateOrEditOpen()) {
      <app-girwa-modal
        [record]="selectedRecordForEdit()"
        [customerPreset]="customerPreset()"
        (dismiss)="closeModal()"
        (saved)="onRecordSaved($event)">
      </app-girwa-modal>
    }

    @if (isReceiptOpen() && selectedRecordForReceipt()) {
      <app-girwa-receipt-modal
        [record]="selectedRecordForReceipt()!"
        (dismiss)="isReceiptOpen.set(false)">
      </app-girwa-receipt-modal>
    }

    @if (isInterestOpen() && selectedRecordForInterest()) {
      <app-girwa-interest-modal
        [record]="selectedRecordForInterest()!"
        (dismiss)="isInterestOpen.set(false)">
      </app-girwa-interest-modal>
    }

    @if (selectedRecordForDetails(); as record) {
      @let fin = service.calculateGirwaFinancials(record);
      <div class="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
        <section role="dialog" aria-modal="true" aria-labelledby="girwa-detail-title"
          class="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
          <header class="flex items-start justify-between gap-4 border-b border-neutral-200 bg-neutral-900 px-4 py-4 text-white sm:px-6">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 id="girwa-detail-title" class="text-base font-extrabold sm:text-lg">Girwa Details</h2>
                <span class="font-mono text-xs font-bold text-amber-300">#{{ record.girwaNo }}</span>
                <span
                  [class]="record.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300' :
                           record.status === 'Released' ? 'bg-blue-500/20 text-blue-300' :
                           'bg-rose-500/20 text-rose-300'"
                  class="rounded-full px-2.5 py-1 text-[10px] font-bold">
                  {{ record.status }}
                </span>
              </div>
              <div class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-neutral-300">
                <span>Pledged {{ record.startDate }}</span>
                @if (record.dueDate) { <span>Due {{ record.dueDate }}</span> }
                @if (record.closedDate) { <span>Released {{ record.closedDate }}</span> }
                @if (record.storageLockerNo) { <span>Locker {{ record.storageLockerNo }}</span> }
              </div>
            </div>
            <button type="button" (click)="selectedRecordForDetails.set(null)"
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-neutral-200 transition hover:bg-white/20 hover:text-white cursor-pointer"
              aria-label="Close Girwa details">
              <span class="material-icons text-lg">close</span>
            </button>
          </header>

          <div class="space-y-4 overflow-y-auto p-4 sm:p-6">
            <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <section class="rounded-xl border border-neutral-200 p-4">
                <h3 class="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-500">Customer</h3>
                <div class="text-base font-extrabold text-neutral-900">{{ record.customerName }}</div>
                <div class="mt-1 text-sm text-neutral-600">{{ record.customerPhone }}</div>
                @if (record.customerAadhaar) {
                  <div class="mt-3 text-xs text-neutral-600"><strong class="text-neutral-800">Aadhaar:</strong> {{ record.customerAadhaar }}</div>
                }
                @if (record.customerAddress) {
                  <div class="mt-2 whitespace-normal break-words text-xs leading-relaxed text-neutral-600"><strong class="text-neutral-800">Address:</strong> {{ record.customerAddress }}</div>
                }
              </section>

              <section class="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <h3 class="mb-3 text-xs font-bold uppercase tracking-wider text-amber-900">Loan summary</h3>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div>
                    <p class="text-[10px] text-neutral-500">Principal</p>
                    <p class="mt-1 text-lg font-black tabular-nums text-neutral-900">₹{{ record.loanAmount | number:'1.0-0' }}</p>
                  </div>
                  <div>
                    <p class="text-[10px] text-neutral-500">Interest rate</p>
                    <p class="mt-1 text-sm font-bold text-neutral-900">{{ record.interestRateMonthly }}% / month</p>
                  </div>
                  <div>
                    <p class="text-[10px] text-neutral-500">Monthly interest</p>
                    <p class="mt-1 text-sm font-bold tabular-nums text-neutral-900">₹{{ fin.monthlyInterestAmount | number:'1.0-0' }}</p>
                  </div>
                  <div>
                    <p class="text-[10px] text-neutral-500">Interest accrued</p>
                    <p class="mt-1 text-sm font-bold tabular-nums text-neutral-900">₹{{ fin.totalInterestAccrued | number:'1.0-0' }}</p>
                  </div>
                  <div>
                    <p class="text-[10px] text-neutral-500">Interest paid</p>
                    <p class="mt-1 text-sm font-bold tabular-nums text-emerald-700">₹{{ fin.totalInterestPaid | number:'1.0-0' }}</p>
                  </div>
                  <div>
                    <p class="text-[10px] text-neutral-500">Elapsed</p>
                    <p class="mt-1 text-sm font-bold text-neutral-900">{{ fin.elapsedMonths }} mo · {{ fin.elapsedDays }} days</p>
                  </div>
                </div>
                <div class="mt-4 flex items-center justify-between gap-3 rounded-lg bg-neutral-900 px-3.5 py-3">
                  <span class="text-xs font-medium text-neutral-300">{{ record.status === 'Released' ? 'Settled total' : 'Pending to settle' }}</span>
                  <strong class="text-lg font-black tabular-nums text-amber-300">₹{{ (record.status === 'Released' ? record.loanAmount : fin.totalPayableToRelease) | number:'1.0-0' }}</strong>
                </div>
              </section>
            </div>

            <section class="overflow-hidden rounded-xl border border-neutral-200">
              <div class="flex items-center justify-between gap-3 bg-neutral-50 px-4 py-3">
                <h3 class="text-xs font-bold uppercase tracking-wider text-neutral-700">Pledged collateral</h3>
                <span class="text-[11px] text-neutral-500">{{ record.items.length }} item(s)</span>
              </div>
              <div class="divide-y divide-neutral-100">
                @for (item of record.items; track item.itemName + $index) {
                  <div class="grid grid-cols-1 gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,0.7fr))] sm:items-center">
                    <div class="min-w-0">
                      <div class="font-semibold text-sm text-neutral-900">{{ item.itemName }}</div>
                      <div class="mt-0.5 text-[11px] text-neutral-500">{{ item.metalType }} · {{ item.purity }}</div>
                      @if (item.itemDescription) {
                        <div class="mt-1 whitespace-normal break-words text-[11px] text-neutral-500">{{ item.itemDescription }}</div>
                      }
                    </div>
                    <div>
                      <div class="text-[10px] text-neutral-500">Gross weight</div>
                      <div class="mt-0.5 text-xs font-semibold text-neutral-900">{{ item.grossWeight }}g</div>
                    </div>
                    <div>
                      <div class="text-[10px] text-neutral-500">Net weight</div>
                      <div class="mt-0.5 text-xs font-semibold text-neutral-900">{{ item.netWeight }}g</div>
                    </div>
                    <div>
                      <div class="text-[10px] text-neutral-500">Valuation</div>
                      <div class="mt-0.5 text-xs font-semibold text-amber-900">₹{{ item.valuationAmount | number:'1.0-0' }}</div>
                    </div>
                  </div>
                }
              </div>
              <div class="flex flex-wrap gap-x-6 gap-y-2 border-t border-neutral-200 bg-neutral-50 px-4 py-3 text-xs">
                <span class="text-neutral-500">Total gross <strong class="text-neutral-900">{{ record.totalGrossWeight | number:'1.2-3' }}g</strong></span>
                <span class="text-neutral-500">Total net <strong class="text-neutral-900">{{ record.totalNetWeight | number:'1.2-3' }}g</strong></span>
                <span class="text-neutral-500">Total valuation <strong class="text-amber-900">₹{{ record.totalValuation | number:'1.0-0' }}</strong></span>
              </div>
            </section>

            <section class="rounded-xl border border-neutral-200 p-4">
              <div class="mb-3 flex items-center justify-between gap-3">
                <h3 class="text-xs font-bold uppercase tracking-wider text-neutral-700">Interest payment history</h3>
                <span class="text-[11px] text-neutral-500">{{ record.interestPayments.length }} payment(s)</span>
              </div>
              @if (record.interestPayments.length > 0) {
                <div class="divide-y divide-neutral-100">
                  @for (payment of record.interestPayments; track payment.id) {
                    <div class="grid grid-cols-1 gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-4 sm:items-start">
                      <div>
                        <div class="text-sm font-bold tabular-nums text-neutral-900">₹{{ payment.amount | number:'1.0-0' }}</div>
                        <div class="mt-0.5 text-[10px] text-neutral-500">{{ payment.date }}</div>
                      </div>
                      <div class="text-xs text-neutral-700">{{ payment.paymentMode }}</div>
                      <div class="text-xs text-neutral-700">{{ payment.monthsCovered }} month(s) covered</div>
                      <div class="text-xs text-neutral-700">{{ payment.receiptNo }}</div>
                      @if (payment.notes) {
                        <div class="whitespace-normal break-words text-[11px] text-neutral-500 sm:col-span-4">{{ payment.notes }}</div>
                      }
                    </div>
                  }
                </div>
              } @else {
                <p class="text-xs text-neutral-400">No interest payments recorded.</p>
              }
            </section>

            @if (record.notes) {
              <section class="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <h3 class="mb-1 text-xs font-bold text-blue-900">Notes</h3>
                <p class="whitespace-pre-wrap break-words text-xs leading-relaxed text-blue-800">{{ record.notes }}</p>
              </section>
            }
          </div>
          <footer class="flex justify-end border-t border-neutral-200 bg-neutral-50 px-4 py-3 sm:px-6">
            <button type="button" (click)="selectedRecordForDetails.set(null)"
              class="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-neutral-800 cursor-pointer">
              Close
            </button>
          </footer>
        </section>
      </div>
    }

    @if (isBulkDeleteConfirmOpen()) {
      <div class="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
        <section class="w-full max-w-sm space-y-4 overflow-hidden rounded-2xl border border-red-200 bg-white p-5 shadow-2xl">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <span class="material-icons text-2xl">delete_forever</span>
            </div>
            <div>
              <h3 class="text-base font-bold text-neutral-900">Delete {{ selectedCustomerGroupsForDelete().length }} customer{{ selectedCustomerGroupsForDelete().length === 1 ? '' : 's' }}?</h3>
              <p class="text-xs text-neutral-500">This permanently deletes {{ selectedGirwaRecordCount() }} Girwa entr{{ selectedGirwaRecordCount() === 1 ? 'y' : 'ies' }}, including entries hidden by filters.</p>
            </div>
          </div>

          <div class="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-neutral-200 bg-neutral-50 p-3">
            @for (group of selectedCustomerGroupsForDelete(); track group.key) {
              <div class="flex items-center justify-between gap-2 text-xs text-neutral-800">
                <span class="truncate font-medium">{{ group.customerName }} · {{ group.customerPhone }}</span>
                <span class="shrink-0 text-[10px] text-neutral-500">{{ group.recordCount }} entries</span>
              </div>
            }
          </div>

          <div class="flex items-center justify-end gap-2.5 pt-1">
            <button type="button" (click)="isBulkDeleteConfirmOpen.set(false)"
              class="cursor-pointer rounded-xl border border-neutral-300 px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100">
              Cancel
            </button>
            <button type="button" (click)="confirmBulkDeleteCustomerGroups()"
              class="cursor-pointer rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-red-500">
              Delete {{ selectedGirwaRecordCount() }}
            </button>
          </div>
        </section>
      </div>
    }
  `
})
export class Girwa {
  readonly service = inject(JewelleryService);

  readonly searchQuery = signal<string>('');
  readonly selectedStatus = signal<string>('ALL');
  readonly selectedMetal = signal<'ALL' | 'GOLD' | 'SILVER'>('ALL');
  readonly sortColumn = signal<GirwaSortColumn>('entry');
  readonly sortDirection = signal<SortDirection>('desc');
  readonly currentPage = signal(1);
  readonly pageSize = signal(25);
  readonly selectedCustomerGroupKeys = signal<Set<string>>(new Set());
  readonly isBulkDeleteConfirmOpen = signal<boolean>(false);
  readonly selectedCustomerGroupsForDelete = computed(() => {
    const selectedKeys = this.selectedCustomerGroupKeys();
    const groups = new Map<string, {
      key: string;
      customerName: string;
      customerPhone: string;
      recordCount: number;
    }>();

    for (const record of this.service.girwa()) {
      const key = this.customerGroupKey(record);
      if (!selectedKeys.has(key)) continue;
      const group = groups.get(key);
      if (group) {
        group.recordCount += 1;
      } else {
        groups.set(key, {
          key,
          customerName: record.customerName,
          customerPhone: record.customerPhone,
          recordCount: 1
        });
      }
    }

    return [...groups.values()];
  });
  readonly selectedGirwaRecordCount = computed(() =>
    this.selectedCustomerGroupsForDelete().reduce((count, group) => count + group.recordCount, 0)
  );
  readonly releasedGirwaCount = computed(() =>
    this.service.girwa().filter(record => record.status === 'Released').length
  );
  readonly defaultedGirwaCount = computed(() =>
    this.service.girwa().filter(record => record.status === 'Defaulted').length
  );

  readonly isCreateOrEditOpen = signal<boolean>(false);
  readonly isMobileCustomerDetailsOpen = signal<boolean>(false);
  readonly selectedRecordForEdit = signal<GirwaRecord | null>(null);
  readonly selectedRecordForDetails = signal<GirwaRecord | null>(null);
  readonly customerPreset = signal<GirwaCustomerPreset | null>(null);

  readonly isReceiptOpen = signal<boolean>(false);
  readonly selectedRecordForReceipt = signal<GirwaRecord | null>(null);

  readonly isInterestOpen = signal<boolean>(false);
  readonly selectedRecordForInterest = signal<GirwaRecord | null>(null);

  readonly filteredRecords = computed(() => {
    let list = [...this.service.girwa()];
    const q = this.searchQuery().toLowerCase().trim();
    const status = this.selectedStatus();
    const metal = this.selectedMetal();

    if (q) {
      list = list.filter(r =>
        r.girwaNo.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerPhone.toLowerCase().includes(q) ||
        (r.storageLockerNo && r.storageLockerNo.toLowerCase().includes(q)) ||
        (r.customerAadhaar && r.customerAadhaar.toLowerCase().includes(q)) ||
        r.items.some(i => i.itemName.toLowerCase().includes(q))
      );
    }

    if (status !== 'ALL') {
      list = list.filter(r => r.status === status);
    }

    if (metal !== 'ALL') {
      list = list.filter(r => {
        if (metal === 'GOLD') return r.items.some(i => i.metalType.includes('Gold'));
        if (metal === 'SILVER') return r.items.some(i => i.metalType.includes('Silver'));
        return true;
      });
    }

    const column = this.sortColumn();
    const direction = this.sortDirection();
    return list.sort((a, b) => {
      let result: number;
      if (column === 'entry') result = a.startDate.localeCompare(b.startDate) || a.girwaNo.localeCompare(b.girwaNo);
      else if (column === 'customer') result = a.customerName.localeCompare(b.customerName);
      else if (column === 'collateral') result = a.items.map(item => item.itemName).join(' ').localeCompare(b.items.map(item => item.itemName).join(' '));
      else if (column === 'principal') result = a.loanAmount - b.loanAmount;
      else if (column === 'interest') result = a.interestRateMonthly - b.interestRateMonthly;
      else if (column === 'settlement') {
        const aSettlement = a.status === 'Released' ? a.loanAmount : this.service.calculateGirwaFinancials(a).totalPayableToRelease;
        const bSettlement = b.status === 'Released' ? b.loanAmount : this.service.calculateGirwaFinancials(b).totalPayableToRelease;
        result = aSettlement - bSettlement;
      } else result = a.status.localeCompare(b.status);
      return direction === 'asc' ? result : -result;
    });
  });

  readonly customerGroups = computed(() => {
    const matchingKeys = new Set(this.filteredRecords().map(record => this.customerGroupKey(record)));
    const groups = new Map<string, GirwaCustomerGroup>();

    for (const record of this.service.girwa()) {
      const key = this.customerGroupKey(record);
      if (!matchingKeys.has(key)) continue;

      let group = groups.get(key);
      if (!group) {
        group = {
          key,
          customerId: key.startsWith('customer:') ? key.slice('customer:'.length) : undefined,
          customerName: record.customerName,
          customerPhone: record.customerPhone,
          customerAddress: record.customerAddress,
          records: [],
          activeCount: 0,
          releasedCount: 0,
          defaultedCount: 0,
          totalPrincipal: 0,
          totalItemCount: 0,
          totalGrossWeight: 0,
          totalNetWeight: 0,
          totalValuation: 0,
          totalInterestPaid: 0,
          totalOutstanding: 0
        };
        groups.set(key, group);
      }

      group.records.push(record);
      if (record.status === 'Active') group.activeCount += 1;
      else if (record.status === 'Released') group.releasedCount += 1;
      else group.defaultedCount += 1;

      const financials = this.service.calculateGirwaFinancials(record);
      group.totalInterestPaid += financials.totalInterestPaid;
      if (record.status !== 'Released') {
        group.totalPrincipal += record.loanAmount;
        group.totalItemCount += record.items.length;
        group.totalGrossWeight += record.totalGrossWeight;
        group.totalNetWeight += record.totalNetWeight;
        group.totalValuation += record.totalValuation;
        group.totalOutstanding += financials.totalPayableToRelease;
      }
    }

    const column = this.sortColumn();
    const direction = this.sortDirection();
    return [...groups.values()]
      .map(group => ({
        ...group,
        records: group.records.sort((a, b) =>
          b.startDate.localeCompare(a.startDate) || b.girwaNo.localeCompare(a.girwaNo)
        )
      }))
      .sort((a, b) => {
        let result: number;
        if (column === 'entry') {
          result = (a.records[0]?.startDate ?? '').localeCompare(b.records[0]?.startDate ?? '');
        } else if (column === 'customer') {
          result = a.customerName.localeCompare(b.customerName);
        } else if (column === 'collateral') {
          result = a.totalNetWeight - b.totalNetWeight;
        } else if (column === 'principal') {
          result = a.totalPrincipal - b.totalPrincipal;
        } else if (column === 'interest') {
          result = a.totalInterestPaid - b.totalInterestPaid;
        } else if (column === 'settlement') {
          result = a.totalOutstanding - b.totalOutstanding;
        } else {
          result = a.activeCount - b.activeCount || a.defaultedCount - b.defaultedCount;
        }
        return direction === 'asc' ? result : -result;
      });
  });

  readonly visibleCustomerGroups = computed(() =>
    paginateItems(this.customerGroups(), this.currentPage(), this.pageSize())
  );
  readonly selectedCustomerGroupDetailKey = signal<string | null>(null);
  readonly selectedCustomerGroupForDetails = computed(() => {
    const groups = this.visibleCustomerGroups();
    return groups.find(group => group.key === this.selectedCustomerGroupDetailKey()) ?? groups[0] ?? null;
  });
  readonly allVisibleCustomerGroupsSelected = computed(() => {
    const groups = this.visibleCustomerGroups();
    const selectedKeys = this.selectedCustomerGroupKeys();
    return groups.length > 0 && groups.every(group => selectedKeys.has(group.key));
  });
  readonly someVisibleCustomerGroupsSelected = computed(() => {
    const groups = this.visibleCustomerGroups();
    const selectedKeys = this.selectedCustomerGroupKeys();
    return groups.some(group => selectedKeys.has(group.key)) && !this.allVisibleCustomerGroupsSelected();
  });

  onSearchInput(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery.set(val);
    this.currentPage.set(1);
  }

  onCustomerGroupSelectionChange(groupKey: string, event: Event): void {
    const checked = (event.target as HTMLInputElement | null)?.checked ?? false;
    this.selectedCustomerGroupKeys.update(selectedKeys => {
      const next = new Set(selectedKeys);
      if (checked) next.add(groupKey);
      else next.delete(groupKey);
      return next;
    });
  }

  toggleAllVisibleCustomerGroups(event: Event): void {
    const checked = (event.target as HTMLInputElement | null)?.checked ?? false;
    const visibleGroups = this.visibleCustomerGroups();
    this.selectedCustomerGroupKeys.update(selectedKeys => {
      const next = new Set(selectedKeys);
      for (const group of visibleGroups) {
        if (checked) next.add(group.key);
        else next.delete(group.key);
      }
      return next;
    });
  }

  setStatusFilter(status: string): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
  }

  toggleSort(column: GirwaSortColumn): void {
    if (this.sortColumn() === column) {
      this.sortDirection.update(direction => direction === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
    this.currentPage.set(1);
  }

  sortIndicator(column: GirwaSortColumn): string {
    if (this.sortColumn() !== column) return '';
    return this.sortDirection() === 'asc' ? '↑' : '↓';
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
    this.currentPage.set(1);
  }

  selectCustomerGroupForDetails(groupKey: string): void {
    this.selectedCustomerGroupDetailKey.set(groupKey);
  }

  openMobileCustomerGroupDetails(groupKey: string): void {
    this.selectCustomerGroupForDetails(groupKey);
    this.isMobileCustomerDetailsOpen.set(true);
  }

  closeMobileCustomerDetails(): void {
    this.isMobileCustomerDetailsOpen.set(false);
  }

  private customerGroupKey(record: GirwaRecord): string {
    if (record.customerId) {
      const linkedById = this.service.customers().find(customer => customer.id === record.customerId);
      if (linkedById) return `customer:${linkedById.id}`;
    }

    const digits = record.customerPhone.replace(/\D/g, '');
    const phone = digits.length > 10 ? digits.slice(-10) : digits;
    if (phone.length >= 7) {
      const linkedCustomer = this.service.customers().find(customer => {
        const customerDigits = customer.phone.replace(/\D/g, '');
        return (customerDigits.length > 10 ? customerDigits.slice(-10) : customerDigits) === phone;
      });
      return linkedCustomer ? `customer:${linkedCustomer.id}` : `phone:${phone}`;
    }

    const normalizedName = record.customerName.trim().toLowerCase().replace(/\s+/g, ' ');
    const linkedCustomer = this.service.customers().find(customer =>
      customer.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedName
    );
    if (linkedCustomer) return `customer:${linkedCustomer.id}`;
    return record.customerId ? `customer:${record.customerId}` : `name:${normalizedName}`;
  }

  onMetalFilterChange(event: Event) {
    this.selectedMetal.set((event.target as HTMLSelectElement).value as 'ALL' | 'GOLD' | 'SILVER');
    this.currentPage.set(1);
  }

  clearFilters() {
    this.searchQuery.set('');
    this.selectedStatus.set('ALL');
    this.selectedMetal.set('ALL');
    this.currentPage.set(1);
  }

  openCreateModal() {
    this.selectedRecordForEdit.set(null);
    this.customerPreset.set(null);
    this.isCreateOrEditOpen.set(true);
  }

  addGirwaForCustomer(group: GirwaCustomerGroup): void {
    this.closeMobileCustomerDetails();
    const latestRecord = group.records[0];
    this.selectedRecordForEdit.set(null);
    this.customerPreset.set({
      customerId: group.customerId,
      customerName: group.customerName,
      customerPhone: group.customerPhone,
      customerAddress: latestRecord.customerAddress ?? group.customerAddress
    });
    this.isCreateOrEditOpen.set(true);
  }

  openEditModal(record: GirwaRecord) {
    this.customerPreset.set(null);
    this.selectedRecordForEdit.set(record);
    this.isCreateOrEditOpen.set(true);
  }

  closeModal() {
    this.isCreateOrEditOpen.set(false);
    this.selectedRecordForEdit.set(null);
    this.customerPreset.set(null);
  }

  onRecordSaved(record: GirwaRecord) {
    this.closeModal();
    this.currentPage.set(1);
    this.selectedCustomerGroupDetailKey.set(this.customerGroupKey(record));
    // Open receipt parcha automatically on creation
    this.selectedRecordForReceipt.set(record);
    this.isReceiptOpen.set(true);
  }

  openReceipt(record: GirwaRecord) {
    this.selectedRecordForReceipt.set(record);
    this.isReceiptOpen.set(true);
  }

  openInterestModal(record: GirwaRecord) {
    this.selectedRecordForInterest.set(record);
    this.isInterestOpen.set(true);
  }

  deleteRecord(record: GirwaRecord) {
    if (confirm(`Are you sure you want to delete Girwa record #${record.girwaNo} for ${record.customerName}?`)) {
      this.service.deleteGirwa(record.id);
    }
  }

  openDeleteSelectedConfirmation(): void {
    if (this.selectedGirwaRecordCount() === 0) {
      this.selectedCustomerGroupKeys.set(new Set());
      return;
    }
    this.isBulkDeleteConfirmOpen.set(true);
  }

  confirmBulkDeleteCustomerGroups(): void {
    const selectedKeys = this.selectedCustomerGroupKeys();
    const selectedRecords = this.service.girwa().filter(record =>
      selectedKeys.has(this.customerGroupKey(record))
    );
    if (selectedRecords.length === 0) {
      this.selectedCustomerGroupKeys.set(new Set());
      this.isBulkDeleteConfirmOpen.set(false);
      return;
    }

    this.service.deleteGirwas(selectedRecords.map(record => record.id));
    this.selectedCustomerGroupKeys.set(new Set());
    if (selectedKeys.has(this.selectedCustomerGroupDetailKey() ?? '')) {
      this.selectedCustomerGroupDetailKey.set(null);
    }
    this.isBulkDeleteConfirmOpen.set(false);
  }
}
