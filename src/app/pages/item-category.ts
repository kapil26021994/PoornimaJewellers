import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JewelleryService } from '../services/jewellery.service';
import { ItemCategory, ItemCategoryMetal } from '../models/jewellery.model';

type MetalFilter = 'ALL' | ItemCategoryMetal;
type StatusFilter = 'ALL' | 'CHECKED' | 'UNCHECKED';

@Component({
  selector: 'app-item-category',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-3 sm:space-y-4 lg:space-y-5 pb-24 lg:pb-8">
      <!-- Dual Checklist Grid (Gold & Silver) -->
      <div [class]="metalFilter() === 'ALL' ? 'grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4' : 'grid grid-cols-1 gap-3 sm:gap-4'">
        <!-- GOLD LIST -->
        @if (metalFilter() === 'ALL' || metalFilter() === 'Gold') {
          <section class="bg-white rounded-2xl border border-amber-200 shadow-xs overflow-hidden flex flex-col min-w-0">
            <!-- Section Header -->
            <div class="px-3 sm:px-4 py-1.5 sm:py-1 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-2">
              <label class="flex items-center gap-2 sm:gap-2.5 cursor-pointer select-none min-w-0">
                <input
                  type="checkbox"
                  [checked]="allVisibleGoldSelected()"
                  [indeterminate]="someVisibleGoldSelected() && !allVisibleGoldSelected()"
                  [disabled]="filteredGold().length === 0"
                  (change)="toggleSelectAll('Gold', $event)"
                  aria-label="Select all visible gold items"
                  class="h-4 w-4 accent-amber-500 cursor-pointer shrink-0" />
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="material-icons text-amber-600 text-base shrink-0">diamond</span>
                    <h3 class="text-xs sm:text-sm font-extrabold text-neutral-900 truncate">Gold List (सोना)</h3>
                  </div>
                </div>
              </label>

              <button
                type="button"
                (click)="openCreateModal('Gold')"
                class="h-7 px-2 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-[10px] font-bold inline-flex items-center gap-0.5 transition cursor-pointer shrink-0 whitespace-nowrap">
                <span class="material-icons leading-none" [style.fontSize.px]="14">add</span>
                Add Gold
              </button>
            </div>

            <!-- Checklist Items -->
            @if (filteredGold().length === 0) {
              <div class="p-6 sm:p-8 text-center text-xs text-neutral-500">
                <span class="material-icons text-3xl text-amber-200 mb-1 block">diamond</span>
                No Gold categories match the current filter.
              </div>
            } @else {
              <ul class="divide-y divide-neutral-100 flex-1 max-h-[60dvh] sm:max-h-[400px] overflow-y-auto overscroll-contain" aria-label="Gold item categories">
                @for (item of filteredGold(); track item.id; let idx = $index) {
                  <li
                    [class]="item.selected ? 'bg-amber-50/70' : 'hover:bg-neutral-50'"
                    class="flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1 transition-colors">
                    <label class="flex flex-1 min-w-0 items-center gap-2.5 sm:gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        [checked]="item.selected"
                        (change)="toggleItem(item.id)"
                        [attr.aria-label]="'Select ' + item.name"
                        class="h-4 w-4 accent-amber-500 cursor-pointer shrink-0" />
                      <div class="min-w-0 flex-1">
                        <div
                          [class]="item.selected ? 'font-bold text-amber-950' : 'font-semibold text-neutral-800'"
                          class="text-xs sm:text-[13px] leading-snug break-words sm:truncate">
                          {{ item.name }}
                        </div>
                        @if (item.notes) {
                          <div class="text-[10px] text-neutral-500 truncate">{{ item.notes }}</div>
                        }
                      </div>
                    </label>

                    <div class="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        (click)="openEditModal(item)"
                        title="Edit item"
                        [attr.aria-label]="'Edit ' + item.name"
                        class="flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center rounded-md text-neutral-500 hover:bg-amber-100 hover:text-amber-800 transition cursor-pointer">
                        <span class="material-icons leading-none" [style.fontSize.px]="14">edit</span>
                      </button>
                      <button
                        type="button"
                        (click)="pendingDelete.set(item)"
                        title="Delete item"
                        [attr.aria-label]="'Delete ' + item.name"
                        class="flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center rounded-md text-neutral-500 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer">
                        <span class="material-icons leading-none" [style.fontSize.px]="14">delete</span>
                      </button>
                    </div>
                  </li>
                }
              </ul>
            }
          </section>
        }

        <!-- SILVER LIST -->
        @if (metalFilter() === 'ALL' || metalFilter() === 'Silver') {
          <section class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col min-w-0">
            <!-- Section Header -->
            <div class="px-3 sm:px-4 py-1.5 sm:py-1 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
              <label class="flex items-center gap-2 sm:gap-2.5 cursor-pointer select-none min-w-0">
                <input
                  type="checkbox"
                  [checked]="allVisibleSilverSelected()"
                  [indeterminate]="someVisibleSilverSelected() && !allVisibleSilverSelected()"
                  [disabled]="filteredSilver().length === 0"
                  (change)="toggleSelectAll('Silver', $event)"
                  aria-label="Select all visible silver items"
                  class="h-4 w-4 accent-slate-700 cursor-pointer shrink-0" />
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="material-icons text-slate-600 text-base shrink-0">filter_vintage</span>
                    <h3 class="text-xs sm:text-sm font-extrabold text-neutral-900 truncate">Silver List (चांदी)</h3>
                  </div>
                </div>
              </label>

              <button
                type="button"
                (click)="openCreateModal('Silver')"
                class="h-7 px-2 rounded-md bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold inline-flex items-center gap-0.5 transition cursor-pointer shrink-0 whitespace-nowrap">
                <span class="material-icons leading-none" [style.fontSize.px]="14">add</span>
                Add Silver
              </button>
            </div>

            <!-- Checklist Items -->
            @if (filteredSilver().length === 0) {
              <div class="p-6 sm:p-8 text-center text-xs text-neutral-500">
                <span class="material-icons text-3xl text-slate-200 mb-1 block">filter_vintage</span>
                No Silver categories match the current filter.
              </div>
            } @else {
              <ul class="divide-y divide-neutral-100 flex-1 max-h-[60dvh] sm:max-h-[400px] overflow-y-auto overscroll-contain" aria-label="Silver item categories">
                @for (item of filteredSilver(); track item.id; let idx = $index) {
                  <li
                    [class]="item.selected ? 'bg-slate-100/80' : 'hover:bg-neutral-50'"
                    class="flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1 transition-colors">
                    <label class="flex flex-1 min-w-0 items-center gap-2.5 sm:gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        [checked]="item.selected"
                        (change)="toggleItem(item.id)"
                        [attr.aria-label]="'Select ' + item.name"
                        class="h-4 w-4 accent-slate-700 cursor-pointer shrink-0" />
                      <div class="min-w-0 flex-1">
                        <div
                          [class]="item.selected ? 'font-bold text-slate-950' : 'font-semibold text-neutral-800'"
                          class="text-xs sm:text-[13px] leading-snug break-words sm:truncate">
                          {{ item.name }}
                        </div>
                        @if (item.notes) {
                          <div class="text-[10px] text-neutral-500 truncate">{{ item.notes }}</div>
                        }
                      </div>
                    </label>

                    <div class="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        (click)="openEditModal(item)"
                        title="Edit item"
                        [attr.aria-label]="'Edit ' + item.name"
                        class="flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center rounded-md text-neutral-500 hover:bg-slate-200 hover:text-slate-900 transition cursor-pointer">
                        <span class="material-icons leading-none" [style.fontSize.px]="14">edit</span>
                      </button>
                      <button
                        type="button"
                        (click)="pendingDelete.set(item)"
                        title="Delete item"
                        [attr.aria-label]="'Delete ' + item.name"
                        class="flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center rounded-md text-neutral-500 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer">
                        <span class="material-icons leading-none" [style.fontSize.px]="14">delete</span>
                      </button>
                    </div>
                  </li>
                }
              </ul>
            }
          </section>
        }
      </div>

      <!-- Add / Edit Modal -->
      @if (isModalOpen()) {
        <div
          class="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="editingItem() ? 'Edit item category' : 'Add item category'"
          (click)="closeModal()">
          <div
            class="w-full sm:max-w-md max-h-[90dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden native-sheet"
            (click)="$event.stopPropagation()">
            <div class="px-4 sm:px-5 py-3 sm:py-3.5 bg-neutral-900 text-white flex items-center justify-between shrink-0">
              <div class="flex items-center gap-2 min-w-0">
                <span class="material-icons text-amber-400 text-lg shrink-0">category</span>
                <h3 class="text-sm font-bold truncate">
                  {{ editingItem() ? 'Edit Item Category' : 'Add New Item Category' }}
                </h3>
              </div>
              <button
                type="button"
                (click)="closeModal()"
                class="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer shrink-0"
                aria-label="Close modal">
                <span class="material-icons text-base">close</span>
              </button>
            </div>

            <form (submit)="saveForm($event)" class="p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-5 space-y-3.5 sm:space-y-4 overflow-y-auto overscroll-contain">
              <div>
                <label class="block text-[11px] font-bold text-neutral-700 mb-1.5">
                  Item Name <span class="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  [value]="formName()"
                  (input)="onFormNameInput($event)"
                  placeholder="e.g. Gold ring(mens/ladies), Payal..."
                  class="w-full h-9 rounded-lg border border-neutral-300 text-xs text-neutral-900 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  autofocus />
              </div>

              <div>
                <label class="block text-[11px] font-bold text-neutral-700 mb-1.5">Metal Category</label>
                <div class="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
                  <button
                    type="button"
                    (click)="formMetal.set('Gold')"
                    [class]="formMetal() === 'Gold'
                      ? 'bg-amber-500 text-neutral-950 border-amber-500 font-bold shadow-xs'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:bg-amber-50 font-semibold'"
                    class="h-9 rounded-lg border text-xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer">
                    <span class="material-icons text-sm">diamond</span>
                    Gold (सोना)
                  </button>
                  <button
                    type="button"
                    (click)="formMetal.set('Silver')"
                    [class]="formMetal() === 'Silver'
                      ? 'bg-slate-800 text-white border-slate-800 font-bold shadow-xs'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:bg-slate-50 font-semibold'"
                    class="h-9 rounded-lg border text-xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer">
                    <span class="material-icons text-sm">filter_vintage</span>
                    Silver (चांदी)
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-neutral-700 mb-1.5">Notes (Optional)</label>
                <textarea
                  rows="2"
                  [value]="formNotes()"
                  (input)="onFormNotesInput($event)"
                  placeholder="Optional remark, purity note, or Hindi alias..."
                  class="w-full rounded-lg border border-neutral-300 text-xs text-neutral-900 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 resize-none"></textarea>
              </div>

              <label class="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  [checked]="formSelected()"
                  (change)="onFormSelectedChange($event)"
                  class="h-4 w-4 accent-amber-500 cursor-pointer" />
                <span class="text-xs font-semibold text-neutral-700">Mark as checked</span>
              </label>

              @if (formError()) {
                <div class="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-semibold text-rose-700">
                  {{ formError() }}
                </div>
              }

              <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="w-full sm:w-auto h-9 px-4 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold cursor-pointer">
                  Cancel
                </button>
                <button
                  type="submit"
                  class="w-full sm:w-auto h-9 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold inline-flex items-center justify-center gap-1 shadow-xs cursor-pointer">
                  <span class="material-icons text-sm">{{ editingItem() ? 'save' : 'add' }}</span>
                  {{ editingItem() ? 'Save Changes' : 'Add Category' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Single Delete Confirmation Modal -->
      @if (pendingDelete(); as item) {
        <div
          class="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete item category"
          (click)="pendingDelete.set(null)">
          <div class="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-neutral-200 p-4 sm:p-5 space-y-4" (click)="$event.stopPropagation()">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <span class="material-icons">delete</span>
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-neutral-900">Delete Item Category?</h3>
                <p class="text-xs text-neutral-600 mt-1 break-words">
                  Remove <strong>"{{ item.name }}"</strong> from the {{ item.metal }} list?
                </p>
              </div>
            </div>
            <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
              <button
                type="button"
                (click)="pendingDelete.set(null)"
                class="w-full sm:w-auto h-9 px-3.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                (click)="confirmSingleDelete()"
                class="w-full sm:w-auto h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                Delete
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Bulk Delete Confirmation Modal -->
      @if (isBulkDeleteOpen()) {
        <div
          class="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm bulk delete"
          (click)="isBulkDeleteOpen.set(false)">
          <div class="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-neutral-200 p-4 sm:p-5 space-y-4" (click)="$event.stopPropagation()">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <span class="material-icons">delete_sweep</span>
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-neutral-900">Delete {{ totalSelectedCount() }} Checked Items?</h3>
                <p class="text-xs text-neutral-600 mt-1">
                  This will remove all currently checked categories from your list.
                </p>
              </div>
            </div>
            <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
              <button
                type="button"
                (click)="isBulkDeleteOpen.set(false)"
                class="w-full sm:w-auto h-9 px-3.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                (click)="confirmBulkDelete()"
                class="w-full sm:w-auto h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                Delete All Checked
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Reset Confirmation Modal -->
      @if (isResetModalOpen()) {
        <div
          class="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm reset default categories"
          (click)="isResetModalOpen.set(false)">
          <div class="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-neutral-200 p-4 sm:p-5 space-y-4" (click)="$event.stopPropagation()">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <span class="material-icons">restart_alt</span>
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-neutral-900">Reset to Default List?</h3>
                <p class="text-xs text-neutral-600 mt-1">
                  This replaces your current list with the default Gold & Silver item categories and unchecks all boxes.
                </p>
              </div>
            </div>
            <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
              <button
                type="button"
                (click)="isResetModalOpen.set(false)"
                class="w-full sm:w-auto h-9 px-3.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                (click)="confirmReset()"
                class="w-full sm:w-auto h-9 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold cursor-pointer">
                Reset List
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class ItemCategoryPage {
  readonly service = inject(JewelleryService);

  readonly searchQuery = signal<string>('');
  readonly metalFilter = signal<MetalFilter>('ALL');
  readonly statusFilter = signal<StatusFilter>('ALL');

  readonly quickGoldName = signal<string>('');
  readonly quickSilverName = signal<string>('');

  // Modal state
  readonly isModalOpen = signal<boolean>(false);
  readonly editingItem = signal<ItemCategory | null>(null);
  readonly formName = signal<string>('');
  readonly formMetal = signal<ItemCategoryMetal>('Gold');
  readonly formNotes = signal<string>('');
  readonly formSelected = signal<boolean>(false);
  readonly formError = signal<string>('');

  // Confirmation modal state
  readonly pendingDelete = signal<ItemCategory | null>(null);
  readonly isBulkDeleteOpen = signal<boolean>(false);
  readonly isResetModalOpen = signal<boolean>(false);

  // Full metal lists
  readonly goldCategories = computed(() =>
    this.service.itemCategories().filter(item => item.metal === 'Gold')
  );

  readonly silverCategories = computed(() =>
    this.service.itemCategories().filter(item => item.metal === 'Silver')
  );

  readonly goldSelectedCount = computed(() =>
    this.goldCategories().filter(item => item.selected).length
  );

  readonly silverSelectedCount = computed(() =>
    this.silverCategories().filter(item => item.selected).length
  );

  readonly totalSelectedCount = computed(() =>
    this.service.itemCategories().filter(item => item.selected).length
  );

  readonly selectedPercent = computed(() => {
    const total = this.service.itemCategories().length;
    if (total === 0) return 0;
    return Math.round((this.totalSelectedCount() / total) * 100);
  });

  readonly hasActiveFilters = computed(
    () =>
      this.searchQuery().trim().length > 0 ||
      this.metalFilter() !== 'ALL' ||
      this.statusFilter() !== 'ALL'
  );

  // Filtered lists
  readonly filteredGold = computed(() => this.applyFilters(this.goldCategories()));
  readonly filteredSilver = computed(() => this.applyFilters(this.silverCategories()));

  readonly visibleGoldSelectedCount = computed(() =>
    this.filteredGold().filter(item => item.selected).length
  );
  readonly visibleSilverSelectedCount = computed(() =>
    this.filteredSilver().filter(item => item.selected).length
  );

  readonly allVisibleGoldSelected = computed(
    () => this.filteredGold().length > 0 && this.visibleGoldSelectedCount() === this.filteredGold().length
  );
  readonly someVisibleGoldSelected = computed(() => this.visibleGoldSelectedCount() > 0);

  readonly allVisibleSilverSelected = computed(
    () => this.filteredSilver().length > 0 && this.visibleSilverSelectedCount() === this.filteredSilver().length
  );
  readonly someVisibleSilverSelected = computed(() => this.visibleSilverSelectedCount() > 0);

  private applyFilters(items: ItemCategory[]): ItemCategory[] {
    const q = this.searchQuery().toLowerCase().trim();
    const status = this.statusFilter();

    return items.filter(item => {
      if (status === 'CHECKED' && !item.selected) return false;
      if (status === 'UNCHECKED' && item.selected) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.notes?.toLowerCase().includes(q) ?? false)
      );
    });
  }

  private isDuplicateName(name: string, metal: ItemCategoryMetal, excludeId?: string): boolean {
    const normalized = name.trim().toLowerCase();
    return this.service.itemCategories().some(
      item =>
        item.id !== excludeId &&
        item.metal === metal &&
        item.name.trim().toLowerCase() === normalized
    );
  }

  onSearchInput(event: Event) {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onStatusFilterChange(event: Event) {
    this.statusFilter.set((event.target as HTMLSelectElement).value as StatusFilter);
  }

  clearFilters() {
    this.searchQuery.set('');
    this.metalFilter.set('ALL');
    this.statusFilter.set('ALL');
  }

  toggleItem(id: string) {
    this.service.toggleItemCategorySelected(id);
  }

  toggleSelectAll(metal: ItemCategoryMetal, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const ids = (metal === 'Gold' ? this.filteredGold() : this.filteredSilver()).map(i => i.id);
    this.service.setItemCategoriesSelected(ids, checked);
  }

  uncheckAll() {
    const ids = this.service.itemCategories().filter(i => i.selected).map(i => i.id);
    this.service.setItemCategoriesSelected(ids, false);
  }

  moveSelectedTo(metal: ItemCategoryMetal) {
    const ids = this.service.itemCategories().filter(i => i.selected).map(i => i.id);
    this.service.moveItemCategoriesToMetal(ids, metal);
  }

  onQuickInput(metal: ItemCategoryMetal, event: Event) {
    const val = (event.target as HTMLInputElement).value;
    if (metal === 'Gold') {
      this.quickGoldName.set(val);
    } else {
      this.quickSilverName.set(val);
    }
  }

  submitQuickAdd(metal: ItemCategoryMetal, event: Event) {
    event.preventDefault();
    const name = (metal === 'Gold' ? this.quickGoldName() : this.quickSilverName()).trim();
    if (!name) return;

    if (this.isDuplicateName(name, metal)) {
      this.service.showToast(`"${name}" already exists in ${metal} list.`, 'error');
      return;
    }

    this.service.addItemCategory({ name, metal });
    if (metal === 'Gold') {
      this.quickGoldName.set('');
    } else {
      this.quickSilverName.set('');
    }
  }

  openCreateModal(defaultMetal: ItemCategoryMetal) {
    this.editingItem.set(null);
    this.formName.set('');
    this.formMetal.set(defaultMetal);
    this.formNotes.set('');
    this.formSelected.set(false);
    this.formError.set('');
    this.isModalOpen.set(true);
  }

  openEditModal(item: ItemCategory) {
    this.editingItem.set(item);
    this.formName.set(item.name);
    this.formMetal.set(item.metal);
    this.formNotes.set(item.notes ?? '');
    this.formSelected.set(item.selected);
    this.formError.set('');
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.editingItem.set(null);
    this.formError.set('');
  }

  onFormNameInput(event: Event) {
    this.formName.set((event.target as HTMLInputElement).value);
    if (this.formError()) this.formError.set('');
  }

  onFormNotesInput(event: Event) {
    this.formNotes.set((event.target as HTMLTextAreaElement).value);
  }

  onFormSelectedChange(event: Event) {
    this.formSelected.set((event.target as HTMLInputElement).checked);
  }

  saveForm(event: Event) {
    event.preventDefault();
    const name = this.formName().trim();
    const metal = this.formMetal();
    const existing = this.editingItem();

    if (!name) {
      this.formError.set('Please enter an item category name.');
      return;
    }

    if (this.isDuplicateName(name, metal, existing?.id)) {
      this.formError.set(`"${name}" already exists in the ${metal} list.`);
      return;
    }

    if (existing) {
      this.service.updateItemCategory(existing.id, {
        name,
        metal,
        notes: this.formNotes(),
        selected: this.formSelected()
      });
    } else {
      this.service.addItemCategory({
        name,
        metal,
        notes: this.formNotes(),
        selected: this.formSelected()
      });
    }

    this.closeModal();
  }

  confirmSingleDelete() {
    const target = this.pendingDelete();
    if (!target) return;
    this.service.deleteItemCategory(target.id);
    this.pendingDelete.set(null);
  }

  confirmBulkDelete() {
    const ids = this.service.itemCategories().filter(i => i.selected).map(i => i.id);
    this.service.deleteItemCategories(ids);
    this.isBulkDeleteOpen.set(false);
  }

  confirmReset() {
    this.service.resetItemCategories();
    this.isResetModalOpen.set(false);
  }
}
