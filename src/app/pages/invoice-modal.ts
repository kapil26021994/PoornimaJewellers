import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InvoiceDocument } from './invoice-document';
import { Sale } from '../models/jewellery.model';

@Component({
  selector: 'app-invoice-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [InvoiceDocument],
  template: `
    <div id="invoice-modal-root" class="fixed inset-0 z-[60] bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="invoice-modal-dialog bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92dvh] flex flex-col overflow-hidden border border-amber-500/20 native-sheet">
        <div class="invoice-modal-actions bg-neutral-900 text-white px-4 pt-2.5 pb-3.5 sm:p-4 border-b border-amber-500/20 shrink-0">
          <div class="w-10 h-1 bg-neutral-700 rounded-full mx-auto mb-2.5 sm:hidden"></div>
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
          <app-invoice-document [sale]="sale()" />
        </div>
      </div>
    </div>
  `
})
export class InvoiceModal {
  readonly sale = input.required<Sale>();
  readonly dismiss = output<void>();

  printInvoice() {
    window.print();
  }
}
