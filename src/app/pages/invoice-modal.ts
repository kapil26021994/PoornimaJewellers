import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { InvoiceDocument, type InvoiceTemplateId } from './invoice-document';
import { Sale } from '../models/jewellery.model';
import { JewelleryService } from '../services/jewellery.service';
import { printDocument } from '../utils/print-document';

@Component({
  selector: 'app-invoice-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [InvoiceDocument],
  template: `
    <div id="invoice-modal-root" class="fixed inset-0 z-[60] bg-black/65 backdrop-blur-sm flex items-start sm:items-center justify-center px-2 pt-3 pb-2 sm:p-4">
      <div class="invoice-modal-dialog bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92dvh] flex flex-col overflow-hidden border border-amber-500/20 native-sheet">
        <div class="invoice-modal-actions bg-neutral-900 text-white px-4 pt-2.5 pb-3.5 sm:p-4 border-b border-amber-500/20 shrink-0">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center space-x-2 min-w-0">
              <span class="material-icons text-amber-400 shrink-0" [style.fontSize.px]="20">receipt_long</span>
              <span class="font-bold text-xs sm:text-sm truncate">
                {{ sale().billType === 'GST' ? 'Tax Invoice' : 'Estimate Bill' }} #{{ sale().invoiceNo }}
              </span>
            </div>
            <div class="flex items-center space-x-2 shrink-0">
              <button (click)="printInvoice()" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition flex items-center cursor-pointer active:scale-95" type="button">
                <span class="material-icons mr-1" [style.fontSize.px]="14">print</span> Print
              </button>
              <button (click)="dismiss.emit()" class="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-neutral-300 transition cursor-pointer" type="button">
                <span class="material-icons" [style.fontSize.px]="16">close</span>
              </button>
            </div>
          </div>
        </div>
        <div class="invoice-modal-body p-3 sm:p-6 overflow-y-auto text-neutral-800 flex-1 bg-neutral-100/70">
          <div class="invoice-template-picker mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            @for (template of invoiceTemplates; track template.id) {
              <button type="button"
                (click)="selectedTemplate.set(template.id)"
                [attr.aria-pressed]="selectedTemplate() === template.id"
                [style.borderColor]="selectedTemplate() === template.id ? '#f59e0b' : '#d4d4d8'"
                [style.backgroundColor]="selectedTemplate() === template.id ? '#fffbeb' : '#ffffff'"
                class="min-w-0 rounded-xl border border-neutral-300 bg-white p-2 text-left transition hover:border-amber-400 cursor-pointer">
                <div class="mb-1.5 h-7 overflow-hidden rounded border border-neutral-200 bg-white">
                  <div class="h-2" [style.backgroundColor]="template.headerColor"></div>
                  <div class="mx-1 mt-1 h-1 w-1/2 rounded" [style.backgroundColor]="template.accentColor"></div>
                  <div class="mx-1 mt-1 h-1 w-3/4 rounded bg-neutral-200"></div>
                </div>
                <span class="block truncate text-[11px] font-bold text-neutral-900">{{ template.label }}</span>
                <span class="block truncate text-[9px] text-neutral-500">{{ template.description }}</span>
              </button>
            }
          </div>
          <div class="invoice-template-picker mb-2 flex items-center justify-between text-xs text-neutral-600">
            <span>Live invoice preview</span>
            <span class="font-bold text-neutral-900">{{ activeTemplate().label }} design</span>
          </div>
          <app-invoice-document [sale]="sale()" [template]="selectedTemplate()" />
        </div>
      </div>
    </div>
  `
})
export class InvoiceModal {
  private readonly service = inject(JewelleryService);
  readonly sale = input.required<Sale>();
  readonly dismiss = output<void>();
  readonly selectedTemplate = signal<InvoiceTemplateId>('classic');
  readonly invoiceTemplates: readonly {
    id: InvoiceTemplateId;
    label: string;
    description: string;
    headerColor: string;
    accentColor: string;
  }[] = [
    { id: 'classic', label: 'Classic', description: 'Warm amber', headerColor: '#171717', accentColor: '#f59e0b' },
    { id: 'royal', label: 'Royal', description: 'Burgundy gold', headerColor: '#9f1239', accentColor: '#d4a84f' },
    { id: 'modern', label: 'Modern', description: 'Teal contemporary', headerColor: '#0f766e', accentColor: '#14b8a6' },
    { id: 'minimal', label: 'Minimal', description: 'Clean monochrome', headerColor: '#e5e5e5', accentColor: '#525252' }
  ];
  readonly activeTemplate = computed(() =>
    this.invoiceTemplates.find(template => template.id === this.selectedTemplate()) ?? this.invoiceTemplates[0]
  );

  printInvoice() {
    const invoice = document.querySelector<HTMLElement>('#invoice-modal-root .invoice-print-area');
    if (!invoice) {
      this.service.showToast('Unable to prepare this invoice for printing. Please try again.', 'error');
      return;
    }

    void printDocument([invoice], `Invoice ${this.sale().invoiceNo}`).catch(error => {
      this.service.showToast(error instanceof Error ? error.message : 'Unable to print this invoice.', 'error');
    });
  }
}
