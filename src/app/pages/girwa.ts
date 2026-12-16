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
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  records: GirwaRecord[];
  activeCount: number;
  totalPrincipal: number;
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
      <!-- Page Header & Action Bar -->
      <div class="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-neutral-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex items-center space-x-3">
          <div class="w-11 h-11 rounded-2xl bg-amber-500 text-neutral-950 flex items-center justify-center font-bold shadow-md shadow-amber-500/20 shrink-0">
            <span class="material-icons text-2xl">account_balance_wallet</span>
          </div>
          <div>
            <div class="flex items-center space-x-2">
              <h2 class="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight">Girwa / Pawn Ledger (गिरवी खाता)</h2>
              <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold border border-amber-300">
                Sarafa Gold Loan
              </span>
            </div>
            <p class="text-xs text-neutral-500">
              Manage pledged jewellery collateral, loan disbursal, monthly interest tracking & release slips
            </p>
          </div>
        </div>

        <button
          (click)="openCreateModal()"
          type="button"
          class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-md shadow-amber-500/25 active:scale-95 shrink-0">
          <span class="material-icons text-base">add</span>
          <span>New Girwa Entry (+ नया गिरवी रखें)</span>
        </button>
      </div>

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
      <div class="bg-white p-3 sm:p-4 rounded-2xl border border-neutral-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative flex-1">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
            <span class="material-icons text-sm">search</span>
          </span>
          <input
            type="text"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            placeholder="Search by customer name, phone, girwa #, locker..."
            aria-label="Search Girwa records"
            class="w-full pl-8 pr-8 py-2 rounded-lg border border-neutral-300 text-xs text-neutral-900 placeholder-neutral-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
          @if (searchQuery()) {
            <button
              type="button"
              (click)="searchQuery.set('')"
              class="absolute inset-y-0 right-0 pr-2.5 flex items-center text-neutral-400 hover:text-neutral-600 cursor-pointer">
              <span class="material-icons text-xs">close</span>
            </button>
          }
        </div>

        <!-- Filters -->
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <!-- Status Filter Tabs -->
          <div class="flex max-w-full flex-wrap rounded-xl border border-neutral-200 bg-neutral-100 p-0.5">
            <button
              type="button"
              (click)="setStatusFilter('ALL')"
              [class]="selectedStatus() === 'ALL' ? 'bg-white shadow-xs font-bold text-neutral-900' : 'text-neutral-600'"
              class="px-2.5 py-1.5 rounded-lg transition cursor-pointer text-[11px]">
              All ({{ service.girwa().length }})
            </button>
            <button
              type="button"
              (click)="setStatusFilter('Active')"
              [class]="selectedStatus() === 'Active' ? 'bg-emerald-600 text-white font-bold shadow-xs' : 'text-neutral-600'"
              class="px-2.5 py-1.5 rounded-lg transition cursor-pointer text-[11px]">
              Active ({{ service.totalActiveGirwaCount() }})
            </button>
            <button
              type="button"
              (click)="setStatusFilter('Released')"
              [class]="selectedStatus() === 'Released' ? 'bg-blue-600 text-white font-bold shadow-xs' : 'text-neutral-600'"
              class="px-2.5 py-1.5 rounded-lg transition cursor-pointer text-[11px]">
              Released ({{ releasedGirwaCount() }})
            </button>
            <button
              type="button"
              (click)="setStatusFilter('Defaulted')"
              [class]="selectedStatus() === 'Defaulted' ? 'bg-rose-600 text-white font-bold shadow-xs' : 'text-neutral-600'"
              class="px-2.5 py-1.5 rounded-lg transition cursor-pointer text-[11px]">
              Defaulted ({{ defaultedGirwaCount() }})
            </button>
          </div>

          <!-- Metal Filter -->
          <select
            [value]="selectedMetal()"
            (change)="onMetalFilterChange($event)"
            aria-label="Filter by metal"
            class="px-3 py-2 rounded-lg border border-neutral-300 text-xs bg-white text-neutral-700 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500">
            <option value="ALL">All Metals (सोना/चांदी)</option>
            <option value="GOLD">Gold Only (सोना)</option>
            <option value="SILVER">Silver Only (चांदी)</option>
          </select>

          @if (searchQuery() || selectedStatus() !== 'ALL' || selectedMetal() !== 'ALL') {
            <button type="button" (click)="clearFilters()"
              class="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-[11px] font-semibold text-neutral-500 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer">
              <span class="material-icons text-sm">filter_alt_off</span>
              Clear
            </button>
          }
        </div>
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
          <div class="flex flex-col gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 class="text-sm font-extrabold text-neutral-900">Girwa Records</h3>
              <p class="text-[11px] text-neutral-500">Showing {{ filteredRecords().length }} of {{ service.girwa().length }} entries</p>
            </div>
            @if (selectedStatus() !== 'ALL' || selectedMetal() !== 'ALL' || searchQuery()) {
              <div class="flex flex-wrap gap-2 text-[10px]">
                @if (selectedStatus() !== 'ALL') {
                  <span class="rounded-full bg-white px-2.5 py-1 font-semibold text-neutral-700 ring-1 ring-neutral-200">{{ selectedStatus() }}</span>
                }
                @if (selectedMetal() !== 'ALL') {
                  <span class="rounded-full bg-white px-2.5 py-1 font-semibold text-neutral-700 ring-1 ring-neutral-200">{{ selectedMetal() === 'GOLD' ? 'Gold only' : 'Silver only' }}</span>
                }
                @if (searchQuery()) {
                  <span class="max-w-48 truncate rounded-full bg-white px-2.5 py-1 font-semibold text-neutral-700 ring-1 ring-neutral-200">Search: {{ searchQuery() }}</span>
                }
              </div>
            }
          </div>
          <div class="overflow-x-auto">
            <table aria-label="Girwa records" class="w-full min-w-[1050px] border-separate border-spacing-0 text-left text-xs">
              <thead>
                <tr class="bg-neutral-900 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                  <th scope="col" class="sticky left-0 z-10 min-w-36 bg-neutral-900 px-4 py-3"><button type="button" (click)="toggleSort('entry')" class="cursor-pointer">Entry {{ sortIndicator('entry') }}</button></th>
                  <th scope="col" class="min-w-44 px-4 py-3"><button type="button" (click)="toggleSort('customer')" class="cursor-pointer">Customer {{ sortIndicator('customer') }}</button></th>
                  <th scope="col" class="min-w-48 px-4 py-3"><button type="button" (click)="toggleSort('collateral')" class="cursor-pointer">Collateral {{ sortIndicator('collateral') }}</button></th>
                  <th scope="col" class="min-w-32 px-4 py-3 text-right"><button type="button" (click)="toggleSort('principal')" class="cursor-pointer">Principal {{ sortIndicator('principal') }}</button></th>
                  <th scope="col" class="min-w-36 px-4 py-3"><button type="button" (click)="toggleSort('interest')" class="cursor-pointer">Interest {{ sortIndicator('interest') }}</button></th>
                  <th scope="col" class="min-w-36 px-4 py-3 text-right"><button type="button" (click)="toggleSort('settlement')" class="cursor-pointer">Settlement {{ sortIndicator('settlement') }}</button></th>
                  <th scope="col" class="min-w-24 px-4 py-3"><button type="button" (click)="toggleSort('status')" class="cursor-pointer">Status {{ sortIndicator('status') }}</button></th>
                  <th scope="col" class="sticky right-0 z-10 min-w-40 bg-neutral-900 px-2 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
          @for (record of visibleRecords(); track record.id) {
            @let fin = service.calculateGirwaFinancials(record);
                @let customerGroup = getCustomerGroup(record);
              <tr class="group transition-colors hover:bg-amber-50/40">
                <td class="sticky left-0 z-10 border-r border-neutral-100 bg-white px-4 py-3 align-middle group-hover:bg-amber-50">
                  <div class="font-mono text-xs font-extrabold text-neutral-900">#{{ record.girwaNo }}</div>
                  <div class="mt-1 text-[10px] text-neutral-500">{{ record.startDate }}</div>
                </td>
                <td class="px-4 py-3 align-middle">
                  <div class="font-semibold text-neutral-900">{{ record.customerName }}</div>
                  <div class="mt-0.5 text-[10px] text-neutral-500">{{ record.customerPhone }}</div>
                  @if (customerGroup && customerGroup.records.length > 1) {
                    <button
                      type="button"
                      (click)="toggleCustomerHistory(record.id)"
                      [attr.aria-expanded]="expandedCustomerHistoryIds().has(record.id)"
                      [attr.aria-label]="(expandedCustomerHistoryIds().has(record.id) ? 'Hide' : 'Show') + ' history for ' + record.customerName"
                      class="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer">
                      <span class="material-icons text-xs">history</span>
                      {{ customerGroup.records.length }} entries · History
                    </button>
                  }
                </td>
                <td class="px-4 py-3 align-middle">
                  <div class="font-semibold text-neutral-800">{{ record.items.length }} pledged item(s)</div>
                  <div class="mt-0.5 text-[10px] text-neutral-500">
                    {{ record.totalNetWeight | number:'1.2-3' }}g net · ₹{{ record.totalValuation | number:'1.0-0' }} value
                  </div>
                </td>
                <td class="px-4 py-3 text-right align-middle font-bold tabular-nums text-neutral-900">
                  ₹{{ record.loanAmount | number:'1.0-0' }}
                </td>
                <td class="px-4 py-3 align-middle">
                  <div class="text-neutral-800">{{ record.interestRateMonthly }}% / mo</div>
                  <div class="mt-0.5 text-[10px] text-neutral-500">Paid ₹{{ fin.totalInterestPaid | number:'1.0-0' }}</div>
                </td>
                <td class="px-4 py-3 text-right align-middle">
                  <div class="font-bold tabular-nums text-neutral-900">
                    ₹{{ (record.status === 'Released' ? record.loanAmount : fin.totalPayableToRelease) | number:'1.0-0' }}
                  </div>
                  <div class="mt-0.5 text-[10px] text-neutral-500">{{ record.status === 'Released' ? 'Settled' : 'Pending' }}</div>
                </td>
                <td class="px-4 py-3 align-middle">
                  <span
                    [class]="record.status === 'Active' ? 'bg-emerald-50 text-emerald-800' :
                             record.status === 'Released' ? 'bg-blue-50 text-blue-800' :
                             'bg-rose-50 text-rose-800'"
                    class="rounded-full px-2.5 py-1 text-[10px] font-bold">
                    {{ record.status }}
                  </span>
                </td>
                <td class="sticky right-0 z-10 border-l border-neutral-100 bg-white px-1.5 py-2 align-middle group-hover:bg-amber-50">
                  <div class="flex items-center justify-end gap-0.5">
                    <button type="button" (click)="toggleRecordDetails(record.id)"
                      class="flex h-6 w-6 items-center justify-center rounded-lg bg-neutral-900 text-white transition hover:bg-neutral-800 cursor-pointer"
                      [attr.aria-expanded]="expandedRecordIds().has(record.id)"
                      [attr.aria-controls]="'girwa-details-' + record.id"
                      [attr.aria-label]="expandedRecordIds().has(record.id) ? 'Hide Girwa details' : 'Show Girwa details'"
                      [title]="expandedRecordIds().has(record.id) ? 'Hide Girwa details' : 'Show Girwa details'">
                      <span class="material-icons text-xs">{{ expandedRecordIds().has(record.id) ? 'expand_less' : 'expand_more' }}</span>
                    </button>
                    <button type="button" (click)="openReceipt(record)"
                      class="flex h-6 w-6 items-center justify-center rounded-lg text-neutral-600 transition hover:bg-neutral-100 cursor-pointer"
                      title="View & Print Parcha" aria-label="View parcha">
                      <span class="material-icons text-xs">description</span>
                    </button>
                    <button type="button" (click)="openInterestModal(record)"
                      class="flex h-6 w-6 items-center justify-center rounded-lg text-amber-800 transition hover:bg-amber-100 cursor-pointer"
                      title="Record interest payment or release" aria-label="Record payment or release">
                      <span class="material-icons text-xs">payments</span>
                    </button>
                    <button type="button" (click)="openEditModal(record)"
                      class="flex h-6 w-6 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-amber-50 hover:text-amber-800 cursor-pointer"
                      title="Edit Record" aria-label="Edit Girwa record">
                      <span class="material-icons text-xs">edit</span>
                    </button>
                    <button type="button" (click)="deleteRecord(record)"
                      class="flex h-6 w-6 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      title="Delete Record" aria-label="Delete Girwa record">
                      <span class="material-icons text-xs">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
              @if (expandedCustomerHistoryIds().has(record.id) && customerGroup) {
                <tr class="bg-amber-50/40">
                  <td colspan="8" class="border-b border-neutral-200 px-4 py-4 sm:px-6">
                    <section class="overflow-hidden rounded-xl border border-amber-200 bg-white">
                      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 bg-amber-50 px-4 py-3">
                        <div>
                          <h3 class="text-xs font-extrabold text-neutral-900">{{ customerGroup.customerName }} · Complete Girwa history</h3>
                          <p class="mt-0.5 text-[10px] text-neutral-600">{{ customerGroup.records.length }} entries · {{ customerGroup.activeCount }} active</p>
                        </div>
                        <button
                          type="button"
                          (click)="openNewGirwaForCustomer(customerGroup)"
                          class="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-[10px] font-bold text-neutral-950 hover:bg-amber-400 cursor-pointer">
                          <span class="material-icons text-sm">add</span>
                          New Girwa for customer
                        </button>
                      </div>
                      <div class="grid grid-cols-3 gap-3 border-b border-neutral-100 px-4 py-3 text-[10px]">
                        <div><div class="text-neutral-500">Total principal</div><div class="mt-0.5 font-bold tabular-nums text-neutral-900">₹{{ customerGroup.totalPrincipal | number:'1.0-0' }}</div></div>
                        <div><div class="text-neutral-500">Interest paid</div><div class="mt-0.5 font-bold tabular-nums text-emerald-800">₹{{ customerGroup.totalInterestPaid | number:'1.0-0' }}</div></div>
                        <div><div class="text-neutral-500">Outstanding</div><div class="mt-0.5 font-bold tabular-nums text-amber-900">₹{{ customerGroup.totalOutstanding | number:'1.0-0' }}</div></div>
                      </div>
                      <div class="divide-y divide-neutral-100">
                        @for (historyRecord of customerGroup.records; track historyRecord.id) {
                          @let historyFinancials = service.calculateGirwaFinancials(historyRecord);
                          <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                            <div class="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-1 text-[10px] sm:grid-cols-5">
                              <div><span class="font-mono font-bold text-neutral-900">#{{ historyRecord.girwaNo }}</span><div class="text-neutral-500">{{ historyRecord.startDate }}</div></div>
                              <div><span class="text-neutral-500">Status</span><div class="font-semibold text-neutral-800">{{ historyRecord.status }}</div></div>
                              <div><span class="text-neutral-500">Principal</span><div class="font-semibold tabular-nums text-neutral-900">₹{{ historyRecord.loanAmount | number:'1.0-0' }}</div></div>
                              <div><span class="text-neutral-500">Interest paid</span><div class="font-semibold tabular-nums text-neutral-900">₹{{ historyFinancials.totalInterestPaid | number:'1.0-0' }}</div></div>
                              <div><span class="text-neutral-500">To settle</span><div class="font-semibold tabular-nums text-amber-900">₹{{ historyFinancials.totalPayableToRelease | number:'1.0-0' }}</div></div>
                            </div>
                            <div class="flex shrink-0 gap-1">
                              <button type="button" (click)="openReceipt(historyRecord)" class="rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer" title="View receipt" aria-label="View receipt"><span class="material-icons text-sm">description</span></button>
                              <button type="button" (click)="openInterestModal(historyRecord)" class="rounded-md p-1.5 text-amber-800 hover:bg-amber-100 cursor-pointer" title="Record interest payment or release" aria-label="Record payment or release"><span class="material-icons text-sm">payments</span></button>
                              <button type="button" (click)="openEditModal(historyRecord)" class="rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer" title="Edit Girwa record" aria-label="Edit Girwa record"><span class="material-icons text-sm">edit</span></button>
                              <button type="button" (click)="deleteRecord(historyRecord)" class="rounded-md p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer" title="Delete Girwa record" aria-label="Delete Girwa record"><span class="material-icons text-sm">delete</span></button>
                            </div>
                          </div>
                        }
                      </div>
                    </section>
                  </td>
                </tr>
              }
              @if (expandedRecordIds().has(record.id)) {
                <tr class="bg-neutral-50">
                  <td [attr.id]="'girwa-details-' + record.id" colspan="8" class="border-b border-neutral-200 px-4 py-4 sm:px-6">
                    <div class="space-y-4">
                      <div class="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        <section class="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                          <h3 class="mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-900">Customer & Girwa information</h3>
                          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <div><div class="text-[10px] text-neutral-500">Customer</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.customerName }}</div></div>
                            <div><div class="text-[10px] text-neutral-500">Phone</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.customerPhone }}</div></div>
                            <div><div class="text-[10px] text-neutral-500">Pledged</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.startDate }}</div></div>
                            @if (record.dueDate) {
                              <div><div class="text-[10px] text-neutral-500">Due date</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.dueDate }}</div></div>
                            }
                            @if (record.closedDate) {
                              <div><div class="text-[10px] text-neutral-500">Released</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.closedDate }}</div></div>
                            }
                            @if (record.storageLockerNo) {
                              <div><div class="text-[10px] text-neutral-500">Locker</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.storageLockerNo }}</div></div>
                            }
                            @if (record.customerAadhaar) {
                              <div><div class="text-[10px] text-neutral-500">Aadhaar</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.customerAadhaar }}</div></div>
                            }
                            @if (record.customerAddress) {
                              <div class="break-words sm:col-span-2"><div class="text-[10px] text-neutral-500">Address</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.customerAddress }}</div></div>
                            }
                          </div>
                        </section>
                        <section class="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                          <h3 class="mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-900">Loan & settlement</h3>
                          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <div><div class="text-[10px] text-neutral-500">Principal</div><div class="mt-0.5 text-sm font-bold text-neutral-900">₹{{ record.loanAmount | number:'1.0-0' }}</div></div>
                            <div><div class="text-[10px] text-neutral-500">Interest rate</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ record.interestRateMonthly }}% / month</div></div>
                            <div><div class="text-[10px] text-neutral-500">Monthly interest</div><div class="mt-0.5 text-sm font-bold text-neutral-900">₹{{ fin.monthlyInterestAmount | number:'1.0-0' }}</div></div>
                            <div><div class="text-[10px] text-neutral-500">Interest accrued</div><div class="mt-0.5 text-sm font-bold text-neutral-900">₹{{ fin.totalInterestAccrued | number:'1.0-0' }}</div></div>
                            <div><div class="text-[10px] text-neutral-500">Interest paid</div><div class="mt-0.5 text-sm font-bold text-emerald-700">₹{{ fin.totalInterestPaid | number:'1.0-0' }}</div></div>
                            <div><div class="text-[10px] text-neutral-500">Elapsed</div><div class="mt-0.5 text-sm font-bold text-neutral-900">{{ fin.elapsedMonths }} mo · {{ fin.elapsedDays }} days</div></div>
                          </div>
                          <div class="mt-3 flex items-center justify-between gap-3 rounded-lg bg-neutral-900 px-3 py-2">
                            <span class="text-xs text-neutral-300">{{ record.status === 'Released' ? 'Settled total' : 'Pending to settle' }}</span>
                            <strong class="text-sm font-black text-amber-300">₹{{ (record.status === 'Released' ? record.loanAmount : fin.totalPayableToRelease) | number:'1.0-0' }}</strong>
                          </div>
                        </section>
                      </div>

                      <section class="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                        <div class="flex items-center justify-between gap-3 bg-white px-4 py-3">
                          <h3 class="text-[10px] font-bold uppercase tracking-wider text-neutral-700">Pledged collateral</h3>
                          <span class="text-[11px] text-neutral-500">{{ record.items.length }} item(s)</span>
                        </div>
                        <div class="divide-y divide-neutral-100">
                          @for (item of record.items; track item.itemName + $index) {
                            <div class="grid grid-cols-2 gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,0.7fr))] sm:items-center">
                              <div class="col-span-2 min-w-0 sm:col-span-1">
                                <div class="text-xs font-semibold text-neutral-900">{{ item.itemName }}</div>
                                <div class="mt-0.5 text-[11px] text-neutral-500">{{ item.metalType }} · {{ item.purity }}</div>
                                @if (item.itemDescription) { <div class="mt-1 break-words text-[11px] text-neutral-500">{{ item.itemDescription }}</div> }
                              </div>
                              <div><div class="text-[10px] text-neutral-500">Gross weight</div><div class="text-xs font-semibold text-neutral-900">{{ item.grossWeight }}g</div></div>
                              <div><div class="text-[10px] text-neutral-500">Net weight</div><div class="text-xs font-semibold text-neutral-900">{{ item.netWeight }}g</div></div>
                              <div><div class="text-[10px] text-neutral-500">Valuation</div><div class="text-xs font-semibold text-amber-900">₹{{ item.valuationAmount | number:'1.0-0' }}</div></div>
                            </div>
                          }
                        </div>
                        <div class="flex flex-wrap gap-x-5 gap-y-1 border-t border-neutral-200 bg-neutral-50 px-4 py-3 text-xs">
                          <span class="text-neutral-500">Total gross <strong class="text-neutral-900">{{ record.totalGrossWeight | number:'1.2-3' }}g</strong></span>
                          <span class="text-neutral-500">Total net <strong class="text-neutral-900">{{ record.totalNetWeight | number:'1.2-3' }}g</strong></span>
                          <span class="text-neutral-500">Total valuation <strong class="text-amber-900">₹{{ record.totalValuation | number:'1.0-0' }}</strong></span>
                        </div>
                      </section>

                      <section class="rounded-xl border border-neutral-200 bg-white p-4">
                        <div class="mb-2 flex items-center justify-between gap-3">
                          <h3 class="text-[10px] font-bold uppercase tracking-wider text-neutral-700">Interest payment history</h3>
                          <span class="text-[11px] text-neutral-500">{{ record.interestPayments.length }} payment(s)</span>
                        </div>
                        @if (record.interestPayments.length > 0) {
                          <div class="divide-y divide-neutral-100">
                            @for (payment of record.interestPayments; track payment.id) {
                              <div class="grid grid-cols-2 gap-2 py-2 text-xs sm:grid-cols-4">
                                <div><strong class="text-neutral-900">₹{{ payment.amount | number:'1.0-0' }}</strong><div class="text-[10px] text-neutral-500">{{ payment.date }}</div></div>
                                <div class="text-neutral-700">{{ payment.paymentMode }}</div>
                                <div class="text-neutral-700">{{ payment.monthsCovered }} month(s) covered</div>
                                <div class="text-neutral-700">{{ payment.receiptNo }}</div>
                                @if (payment.notes) { <div class="break-words text-[11px] text-neutral-500 sm:col-span-4">{{ payment.notes }}</div> }
                              </div>
                            }
                          </div>
                        } @else {
                          <p class="text-xs text-neutral-400">No interest payments recorded.</p>
                        }
                      </section>

                      @if (record.notes) {
                        <section class="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                          <h3 class="mb-1 text-[10px] font-bold uppercase tracking-wider text-blue-900">Notes</h3>
                          <p class="whitespace-pre-wrap break-words text-xs text-blue-800">{{ record.notes }}</p>
                        </section>
                      }
                      <div class="flex justify-end">
                        <button type="button" (click)="selectedRecordForDetails.set(record)"
                          class="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-neutral-700 transition hover:bg-neutral-100 cursor-pointer">
                          Open full details
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              }
          }
              </tbody>
            </table>
          </div>
          <div class="flex items-center justify-center gap-1.5 border-t border-neutral-100 bg-neutral-50 px-3 py-2 text-[10px] text-neutral-500 sm:hidden">
            <span class="material-icons text-xs">swipe</span>
            Scroll horizontally for more actions
          </div>
        </section>
        <div class="space-y-3 lg:hidden">
          @for (record of visibleRecords(); track record.id) {
            @let fin = service.calculateGirwaFinancials(record);
            @let customerGroup = getCustomerGroup(record);
            <article class="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
              <div class="flex items-start justify-between gap-3 bg-neutral-50 px-4 py-3">
                <div>
                  <div class="font-mono text-sm font-extrabold text-neutral-900">#{{ record.girwaNo }}</div>
                  <div class="mt-0.5 text-[11px] text-neutral-500">{{ record.startDate }}</div>
                </div>
                <span
                  [class]="record.status === 'Active' ? 'bg-emerald-50 text-emerald-800' : record.status === 'Released' ? 'bg-blue-50 text-blue-800' : 'bg-rose-50 text-rose-800'"
                  class="rounded-full px-2.5 py-1 text-[10px] font-bold">
                  {{ record.status }}
                </span>
              </div>

              <div class="px-4 py-3">
                <div class="text-sm font-bold text-neutral-900">{{ record.customerName }}</div>
                <div class="mt-0.5 text-xs text-neutral-500">{{ record.customerPhone }}</div>
                @if (customerGroup && customerGroup.records.length > 1) {
                  <button
                    type="button"
                    (click)="toggleCustomerHistory(record.id)"
                    [attr.aria-expanded]="expandedCustomerHistoryIds().has(record.id)"
                    class="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer">
                    <span class="material-icons text-xs">history</span>
                    {{ customerGroup.records.length }} entries · {{ expandedCustomerHistoryIds().has(record.id) ? 'Hide history' : 'View history' }}
                  </button>
                }
              </div>

              <div class="grid grid-cols-2 gap-3 border-y border-neutral-100 bg-neutral-50/70 px-4 py-3">
                <div>
                  <div class="text-[10px] text-neutral-500">Principal</div>
                  <div class="mt-0.5 text-sm font-extrabold tabular-nums text-neutral-900">₹{{ record.loanAmount | number:'1.0-0' }}</div>
                </div>
                <div>
                  <div class="text-[10px] text-neutral-500">{{ record.status === 'Released' ? 'Settled' : 'To settle' }}</div>
                  <div class="mt-0.5 text-sm font-extrabold tabular-nums text-amber-900">₹{{ (record.status === 'Released' ? record.loanAmount : fin.totalPayableToRelease) | number:'1.0-0' }}</div>
                </div>
                <div>
                  <div class="text-[10px] text-neutral-500">Pledged items</div>
                  <div class="mt-0.5 text-xs font-semibold text-neutral-800">{{ record.items.length }} item(s) · {{ record.totalNetWeight | number:'1.2-3' }}g net</div>
                </div>
                <div>
                  <div class="text-[10px] text-neutral-500">Interest</div>
                  <div class="mt-0.5 text-xs font-semibold text-neutral-800">{{ record.interestRateMonthly }}% / mo · ₹{{ fin.totalInterestPaid | number:'1.0-0' }} paid</div>
                </div>
              </div>

              <div class="grid grid-cols-5 gap-2 border-t border-neutral-100 px-4 py-2.5">
                <button type="button" (click)="openReceipt(record)" class="flex h-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 cursor-pointer" title="Receipt" aria-label="View receipt">
                  <span class="material-icons text-lg">description</span>
                </button>
                <button type="button" (click)="openInterestModal(record)" class="flex h-10 items-center justify-center rounded-xl bg-amber-100 text-amber-900 hover:bg-amber-200 cursor-pointer" title="Payment or settlement" aria-label="Record payment or settlement">
                  <span class="material-icons text-lg">payments</span>
                </button>
                <button type="button" (click)="selectedRecordForDetails.set(record)" class="flex h-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 cursor-pointer" title="Details" aria-label="View full details">
                  <span class="material-icons text-lg">info</span>
                </button>
                <button type="button" (click)="openEditModal(record)" class="flex h-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 cursor-pointer" title="Edit" aria-label="Edit Girwa record">
                  <span class="material-icons text-lg">edit</span>
                </button>
                <button type="button" (click)="deleteRecord(record)" class="flex h-10 items-center justify-center rounded-xl border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 cursor-pointer" title="Delete" aria-label="Delete Girwa record">
                  <span class="material-icons text-lg">delete</span>
                </button>
              </div>

              @if (expandedCustomerHistoryIds().has(record.id) && customerGroup) {
                <section class="border-t border-amber-200 bg-amber-50/50">
                  <div class="flex items-center justify-between gap-2 px-4 py-3">
                    <div>
                      <h3 class="text-xs font-extrabold text-neutral-900">Complete Girwa history</h3>
                      <p class="mt-0.5 text-[10px] text-neutral-600">{{ customerGroup.records.length }} entries · ₹{{ customerGroup.totalOutstanding | number:'1.0-0' }} outstanding</p>
                    </div>
                    <button
                      type="button"
                      (click)="openNewGirwaForCustomer(customerGroup)"
                      class="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-2 text-[10px] font-bold text-neutral-950 hover:bg-amber-400 cursor-pointer">
                      <span class="material-icons text-sm">add</span>
                      New Girwa
                    </button>
                  </div>
                  <div class="divide-y divide-amber-100">
                    @for (historyRecord of customerGroup.records; track historyRecord.id) {
                      @let historyFinancials = service.calculateGirwaFinancials(historyRecord);
                      <div class="bg-white px-4 py-3">
                        <div class="flex items-center justify-between gap-2">
                          <div>
                            <div class="font-mono text-xs font-bold text-neutral-900">#{{ historyRecord.girwaNo }}</div>
                            <div class="text-[10px] text-neutral-500">{{ historyRecord.startDate }}</div>
                          </div>
                          <span
                            [class]="historyRecord.status === 'Active' ? 'bg-emerald-50 text-emerald-800' : historyRecord.status === 'Released' ? 'bg-blue-50 text-blue-800' : 'bg-rose-50 text-rose-800'"
                            class="rounded-full px-2 py-1 text-[9px] font-bold">
                            {{ historyRecord.status }}
                          </span>
                        </div>
                        <div class="mt-2 grid grid-cols-3 gap-2 text-[10px]">
                          <div><div class="text-neutral-500">Principal</div><div class="font-bold text-neutral-900">₹{{ historyRecord.loanAmount | number:'1.0-0' }}</div></div>
                          <div><div class="text-neutral-500">Interest paid</div><div class="font-bold text-neutral-900">₹{{ historyFinancials.totalInterestPaid | number:'1.0-0' }}</div></div>
                          <div><div class="text-neutral-500">To settle</div><div class="font-bold text-amber-900">₹{{ historyFinancials.totalPayableToRelease | number:'1.0-0' }}</div></div>
                        </div>
                        <div class="mt-2 flex gap-1">
                          <button type="button" (click)="openReceipt(historyRecord)" class="rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer" title="View receipt" aria-label="View receipt"><span class="material-icons text-sm">description</span></button>
                          <button type="button" (click)="openInterestModal(historyRecord)" class="rounded-md p-1.5 text-amber-800 hover:bg-amber-100 cursor-pointer" title="Record interest payment or release" aria-label="Record payment or release"><span class="material-icons text-sm">payments</span></button>
                          <button type="button" (click)="openEditModal(historyRecord)" class="rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer" title="Edit Girwa record" aria-label="Edit Girwa record"><span class="material-icons text-sm">edit</span></button>
                          <button type="button" (click)="deleteRecord(historyRecord)" class="rounded-md p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer" title="Delete Girwa record" aria-label="Delete Girwa record"><span class="material-icons text-sm">delete</span></button>
                        </div>
                      </div>
                    }
                  </div>
                </section>
              }
            </article>
          }
        </div>
        <app-table-pagination
          class="mt-2 block"
          [page]="currentPage()"
          [pageSize]="pageSize()"
          [totalItems]="filteredRecords().length"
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
  readonly expandedCustomerHistoryIds = signal<Set<string>>(new Set());
  readonly releasedGirwaCount = computed(() =>
    this.service.girwa().filter(record => record.status === 'Released').length
  );
  readonly defaultedGirwaCount = computed(() =>
    this.service.girwa().filter(record => record.status === 'Defaulted').length
  );

  readonly isCreateOrEditOpen = signal<boolean>(false);
  readonly selectedRecordForEdit = signal<GirwaRecord | null>(null);
  readonly selectedRecordForDetails = signal<GirwaRecord | null>(null);
  readonly expandedRecordIds = signal<Set<string>>(new Set());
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

  readonly visibleRecords = computed(() =>
    paginateItems(this.filteredRecords(), this.currentPage(), this.pageSize())
  );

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
          customerName: record.customerName,
          customerPhone: record.customerPhone,
          customerAddress: record.customerAddress,
          records: [],
          activeCount: 0,
          totalPrincipal: 0,
          totalInterestPaid: 0,
          totalOutstanding: 0
        };
        groups.set(key, group);
      }

      const financials = this.service.calculateGirwaFinancials(record);
      group.records.push(record);
      group.activeCount += record.status === 'Active' ? 1 : 0;
      group.totalPrincipal += record.loanAmount;
      group.totalInterestPaid += financials.totalInterestPaid;
      group.totalOutstanding += financials.totalPayableToRelease;
    }

    return [...groups.values()]
      .map(group => ({
        ...group,
        records: group.records.sort((a, b) =>
          b.startDate.localeCompare(a.startDate) || b.girwaNo.localeCompare(a.girwaNo)
        )
      }))
      .sort((a, b) =>
        (b.records[0]?.startDate ?? '').localeCompare(a.records[0]?.startDate ?? '')
      );
  });

  onSearchInput(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery.set(val);
    this.currentPage.set(1);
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

  getCustomerGroup(record: GirwaRecord): GirwaCustomerGroup | null {
    const key = this.customerGroupKey(record);
    return this.customerGroups().find(group => group.key === key) ?? null;
  }

  toggleCustomerHistory(recordId: string): void {
    this.expandedCustomerHistoryIds.update(expandedIds => {
      const next = new Set(expandedIds);
      if (next.has(recordId)) next.delete(recordId);
      else next.add(recordId);
      return next;
    });
  }

  private customerGroupKey(record: GirwaRecord): string {
    if (record.customerId) return `customer:${record.customerId}`;

    const digits = record.customerPhone.replace(/\D/g, '');
    const phone = digits.length > 10 ? digits.slice(-10) : digits;
    if (phone.length >= 7) {
      const matchingCustomer = this.service.customers().find(customer => {
        const customerDigits = customer.phone.replace(/\D/g, '');
        return (customerDigits.length > 10 ? customerDigits.slice(-10) : customerDigits) === phone;
      });
      if (matchingCustomer) return `customer:${matchingCustomer.id}`;
      return `phone:${phone}`;
    }

    const normalizedName = record.customerName.trim().toLowerCase().replace(/\s+/g, ' ');
    const matchingCustomer = this.service.customers().find(customer =>
      customer.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedName
    );
    return matchingCustomer ? `customer:${matchingCustomer.id}` : `name:${normalizedName}`;
  }

  toggleRecordDetails(recordId: string) {
    this.expandedRecordIds.update(expandedIds => {
      const nextExpandedIds = new Set(expandedIds);
      if (nextExpandedIds.has(recordId)) {
        nextExpandedIds.delete(recordId);
      } else {
        nextExpandedIds.add(recordId);
      }
      return nextExpandedIds;
    });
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

  openNewGirwaForCustomer(group: GirwaCustomerGroup): void {
    const latestRecord = group.records[0];
    this.selectedRecordForEdit.set(null);
    this.customerPreset.set({
      customerId: latestRecord.customerId,
      customerName: group.customerName,
      customerPhone: group.customerPhone,
      customerAddress: latestRecord.customerAddress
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
}
