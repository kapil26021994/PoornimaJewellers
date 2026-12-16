import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-table-pagination',
  standalone: true,
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs">
      <span class="text-neutral-600 tabular-nums">
        Showing {{ firstItem() }}–{{ lastItem() }} of {{ totalItems() }}
      </span>
      <div class="flex items-center gap-2">
        <label class="flex items-center gap-1.5 text-neutral-600">
          Rows
          <select
            [value]="pageSize()"
            (change)="onPageSizeChange($event)"
            class="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900">
            @for (size of pageSizes; track size) {
              <option [value]="size">{{ size }}</option>
            }
          </select>
        </label>
        <button
          type="button"
          (click)="pageChange.emit(safePage() - 1)"
          [disabled]="safePage() <= 1"
          class="rounded-lg border border-neutral-200 px-2.5 py-1 font-semibold text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40">
          Previous
        </button>
        <span class="min-w-16 text-center text-neutral-600 tabular-nums">
          {{ safePage() }} / {{ pageCount() }}
        </span>
        <button
          type="button"
          (click)="pageChange.emit(safePage() + 1)"
          [disabled]="safePage() >= pageCount()"
          class="rounded-lg border border-neutral-200 px-2.5 py-1 font-semibold text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40">
          Next
        </button>
      </div>
    </div>
  `
})
export class TablePagination {
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly totalItems = input.required<number>();
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();
  readonly pageSizes = [10, 25, 50, 100] as const;

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.pageSize())));
  readonly safePage = computed(() => Math.min(Math.max(1, this.page()), this.pageCount()));
  readonly firstItem = computed(() =>
    this.totalItems() === 0 ? 0 : (this.safePage() - 1) * this.pageSize() + 1
  );
  readonly lastItem = computed(() => Math.min(this.safePage() * this.pageSize(), this.totalItems()));

  onPageSizeChange(event: Event): void {
    const value = Number((event.target as HTMLSelectElement | null)?.value);
    if (this.pageSizes.some(size => size === value)) {
      this.pageSizeChange.emit(value);
    }
  }
}
