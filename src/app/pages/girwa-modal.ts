import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, ElementRef, inject, input, OnDestroy, OnInit, output, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { JewelleryService } from '../services/jewellery.service';
import { GirwaItem, GirwaRecord, GirwaStatus, ItemCategory, MetalType } from '../models/jewellery.model';

@Component({
  selector: 'app-girwa-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="bg-white rounded-t-2xl sm:rounded-xl shadow-2xl max-w-6xl w-full max-h-[94dvh] flex flex-col overflow-hidden border border-neutral-300">
        <!-- Modal Header -->
        <div class="bg-neutral-900 text-white px-4 py-3 sm:px-6 sm:py-3.5 border-b border-neutral-800 flex items-center justify-between shrink-0">
          <div class="flex items-center space-x-2.5">
            <div class="w-8 h-8 rounded-lg bg-amber-500 text-neutral-950 flex items-center justify-center font-bold">
              <span class="material-icons !text-[18px]">account_balance_wallet</span>
            </div>
            <div>
              <h3 class="font-bold text-sm sm:text-base text-white">
                {{ previewMode() ? (isEditMode() ? 'Review Girwa Changes' : 'Review New Girwa Entry') : (isEditMode() ? 'Edit Girwa Record (गिरवी विवरण बदलें)' : 'New Girwa Entry (नया गिरवी खाता)') }}
              </h3>
              <p class="text-[11px] text-neutral-400">
                {{ previewMode() ? 'Verify the details before final save' : 'Pawn pledge against gold & silver collateral (गिरवी आभूषण ऋण)' }}
              </p>
            </div>
          </div>
          <button (click)="dismiss.emit()" type="button" class="w-7 h-7 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white flex items-center justify-center transition cursor-pointer">
            <span class="material-icons !text-[18px]">close</span>
          </button>
        </div>

        <input #rearCaptureInput type="file" accept="image/*" capture="environment" class="hidden" (change)="onRecordImagesSelected($event)" />

        <!-- Form Body -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" (click)="closeItemDropdown()" class="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 text-neutral-800 text-xs">
          <div [attr.inert]="previewMode() ? '' : null" [attr.aria-readonly]="previewMode()">
          <!-- SECTION 1: CUSTOMER DETAILS -->
          <div class="bg-neutral-50 p-3.5 sm:p-4 rounded-xl border border-neutral-200 space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="font-bold text-neutral-900 text-xs uppercase tracking-wide flex items-center">
                <span class="material-icons text-amber-600 mr-1 !text-[18px]">person</span>
                1. Customer Details (ग्राहक विवरण)
              </h4>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <span class="block font-semibold text-neutral-700 mb-1">Customer Name (ग्राहक नाम) *</span>
                @if (!isEditMode() && existingCustomers().length > 0 && (!customerPreset() || customerPreset()?.customerId)) {
                  <select
                    [value]="form.controls.customerId.value ?? ''"
                    (change)="onSelectExistingCustomer($event)"
                    class="w-full px-2.5 py-1.5 bg-white border border-neutral-300 rounded text-neutral-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none">
                    <option value="">-- Choose Registered Customer --</option>
                    @for (cust of existingCustomers(); track cust.id) {
                      <option [value]="cust.id">{{ cust.name }} ({{ cust.phone }})</option>
                    }
                  </select>
                } @else {
                  <input
                    type="text"
                    formControlName="customerName"
                    (input)="clearCustomerLink()"
                    placeholder="e.g. Ramesh Kumar"
                    class="w-full px-2.5 py-1.5 rounded border border-neutral-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
                }
              </div>

              <div>
                <span class="block font-semibold text-neutral-700 mb-1">Phone Number (मोबाइल नंबर) *</span>
                <input
                  type="tel"
                  formControlName="customerPhone"
                  (input)="clearCustomerLink()"
                  placeholder="e.g. 9876543210"
                  class="w-full px-2.5 py-1.5 rounded border border-neutral-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
              </div>

              <div>
                <span class="block font-semibold text-neutral-700 mb-1">Aadhaar / ID No. (पहचान पत्र / आधार)</span>
                <input
                  type="text"
                  formControlName="customerAadhaar"
                  placeholder="e.g. 5421-9876-1234"
                  class="w-full px-2.5 py-1.5 rounded border border-neutral-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
              </div>

              <div class="sm:col-span-2 md:col-span-3">
                <span class="block font-semibold text-neutral-700 mb-1">Residential Address (पता)</span>
                <input
                  type="text"
                  formControlName="customerAddress"
                  placeholder="e.g. Ward 4, Sarafa Bazar, Jaipur"
                  class="w-full px-2.5 py-1.5 rounded border border-neutral-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
              </div>

              <div class="sm:col-span-2 md:col-start-4 md:row-span-2 lg:-mt-[108px] h-[160px] flex min-w-0 flex-col justify-start gap-2 rounded-lg border border-neutral-200 bg-white p-2">
                <input #recordImageInput type="file" accept="image/*" class="hidden" (change)="onRecordImagesSelected($event)" />
                @if (form.controls.recordImages.value.length > 0) {
                  <div class="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                    <img [src]="form.controls.recordImages.value[0]" alt="Girwa cover photo preview" class="h-full w-full object-cover" />
                  </div>
                } @else {
                  <div class="aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                    <img src="/images/p1.jpg" alt="Default jewellery photo" class="h-full w-full object-cover" />
                  </div>
                }
                <div class="flex gap-2">
                  @if (!previewMode()) {
                    <button
                      type="button"
                      (click)="recordImageInput.click()"
                      class="flex-1 rounded bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-900 hover:bg-amber-200">
                      Upload Image
                    </button>
                  }
                  
                </div>
                @if (recordImageProcessing() > 0) {
                  <span class="text-[10px] text-neutral-500">Preparing {{ recordImageProcessing() }} photo(s)…</span>
                }
                @if (recordImageError()) {
                  <p class="text-[10px] text-rose-600">{{ recordImageError() }}</p>
                }
              </div>
            </div>
          </div>

          <!-- SECTION 2: PLEDGED ORNAMENTS (COLLATERAL) -->
          <div class="bg-neutral-50 p-3.5 sm:p-4 rounded-xl border border-neutral-200 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 class="font-bold text-neutral-900 text-xs uppercase tracking-wide flex items-center">
                  <span class="material-icons text-amber-600 mr-1 !text-[18px]">diamond</span>
                  2. Pledged Ornaments Collateral (गिरवी रखे आभूषण)
                </h4>
              </div>
              @if (!previewMode()) {
                <div class="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    (click)="openBulkAddModal()"
                    class="px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-amber-300 font-bold text-[11px] transition flex items-center space-x-1 cursor-pointer whitespace-nowrap">
                    <span class="material-icons !text-[16px]">playlist_add</span>
                    <span>Bulk Add (+ कई जोड़ें)</span>
                  </button>
                  <button
                    type="button"
                    (click)="addPledgedItem()"
                    class="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-[11px] transition flex items-center space-x-1 cursor-pointer whitespace-nowrap">
                    <span class="material-icons !text-[18px]">add</span>
                    <span>Add Item (+ आभूषण जोड़ें)</span>
                  </button>
                </div>
              }
            </div>

            <!-- Items FormArray -->
            <div class="max-h-64 overflow-y-auto rounded-lg border border-neutral-200 lg:overflow-x-auto" formArrayName="items">
              <table class="w-full text-left text-xs lg:min-w-[900px]">
                <thead class="sticky top-0 z-10 hidden bg-white text-[10px] font-semibold text-neutral-600 lg:table-header-group">
                  <tr>
                    <th scope="col" class="w-10 px-2 py-1.5">#</th>
                    <th scope="col" class="min-w-40 px-1.5 py-1.5">Item Name *</th>
                    <th scope="col" class="min-w-32 px-1.5 py-1.5">Metal Type *</th>
                    <th scope="col" class="min-w-28 px-1.5 py-1.5">Purity</th>
                    <th scope="col" class="min-w-28 px-1.5 py-1.5">Gross Wt (g) *</th>
                    <th scope="col" class="min-w-28 px-1.5 py-1.5">Net Wt (g) *</th>
                    <th scope="col" class="min-w-36 px-1.5 py-1.5">Valuation (₹)</th>
                    <th scope="col" class="w-16 px-2 py-1.5"><span class="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody class="block bg-white lg:table-row-group lg:divide-y lg:divide-neutral-100">
                  @for (itemCtrl of itemsArray.controls; track itemCtrl) {
                    <tr [formGroupName]="$index" class="grid grid-cols-2 gap-2 rounded-lg border border-neutral-200 bg-white p-3 shadow-xs hover:bg-amber-50/30 lg:table-row lg:rounded-none lg:border-0 lg:p-0 lg:shadow-none">
                      <td class="flex items-center gap-1.5 px-0 py-0 font-semibold text-neutral-600 lg:table-cell lg:px-2 lg:py-1.5">
                        <span class="text-[10px] font-semibold uppercase tracking-wide text-neutral-500 lg:hidden">Ornament</span>
                        {{ $index + 1 }}
                      </td>
                      <td
                        class="relative min-w-0 px-0 py-0 lg:px-1.5 lg:py-1.5"
                        [class.z-20]="activeItemDropdownIndex() === $index">
                        <span class="mb-1 block text-[10px] font-semibold text-neutral-500 lg:hidden">Item Name *</span>
                        <button
                          type="button"
                          (click)="$event.stopPropagation(); toggleItemDropdown($index, $event)"
                          [attr.aria-expanded]="activeItemDropdownIndex() === $index"
                          [attr.aria-label]="'Select item for ornament ' + ($index + 1)"
                          class="flex h-8 w-full items-center justify-between rounded border border-neutral-300 bg-white px-2 text-left text-xs text-neutral-900 outline-none focus:border-amber-500">
                          <span class="truncate">{{ itemCtrl.get('itemName')?.value || 'Select item' }}</span>
                          <span class="material-icons ml-1 !text-[16px]">arrow_drop_down</span>
                        </button>
                        @if (activeItemDropdownIndex() === $index) {
                          @if (itemDropdownPosition(); as position) {
                            <div
                              class="fixed z-[60] max-h-28 overflow-y-auto rounded border border-neutral-300 bg-white shadow-lg"
                              [style.top.px]="position.top"
                              [style.left.px]="position.left"
                              [style.width.px]="position.width">
                              @for (itemName of popularJewelleryItems; track itemName) {
                                <button
                                  type="button"
                                  (pointerdown)="$event.preventDefault(); $event.stopPropagation(); selectPledgedItem(itemCtrl, itemName)"
                                  class="block w-full cursor-pointer border-b border-neutral-100 px-2.5 py-1.5 text-left text-xs text-neutral-800 last:border-0 hover:bg-amber-50">
                                  {{ itemName }}
                                </button>
                              }
                            </div>
                          }
                        }
                      </td>
                      <td class="min-w-0 px-0 py-0 lg:px-1.5 lg:py-1.5">
                        <span class="mb-1 block text-[10px] font-semibold text-neutral-500 lg:hidden">Metal Type *</span>
                        <select
                          formControlName="metalType"
                          (change)="onMetalTypeChange($index)"
                          class="h-8 w-full rounded border border-neutral-300 bg-white px-1.5 text-xs outline-none focus:border-amber-500">
                          <option value="22K Gold">22K Gold</option>
                          <option value="24K Gold">24K Gold</option>
                          <option value="18K Gold">18K Gold</option>
                          <option value="14K Gold">14K Gold</option>
                          <option value="925 Silver">925 Silver</option>
                          <option value="Pure Silver">Pure Silver</option>
                        </select>
                      </td>
                      <td class="min-w-0 px-0 py-0 lg:px-1.5 lg:py-1.5">
                        <span class="mb-1 block text-[10px] font-semibold text-neutral-500 lg:hidden">Purity</span>
                        <input
                          type="text"
                          formControlName="purity"
                          placeholder="916 / 22K"
                          class="h-8 w-full rounded border border-neutral-300 px-2 text-xs outline-none focus:border-amber-500" />
                      </td>
                      <td class="min-w-0 px-0 py-0 lg:px-1.5 lg:py-1.5">
                        <span class="mb-1 block text-[10px] font-semibold text-neutral-500 lg:hidden">Gross Wt (g) *</span>
                        <input
                          type="number"
                          step="0.001"
                          min="0"
                          formControlName="grossWeight"
                          (input)="onWeightInput($index)"
                          placeholder="0.000"
                          class="h-8 w-full rounded border border-neutral-300 px-2 text-xs outline-none focus:border-amber-500" />
                      </td>
                      <td class="min-w-0 px-0 py-0 lg:px-1.5 lg:py-1.5">
                        <span class="mb-1 block text-[10px] font-semibold text-neutral-500 lg:hidden">Net Wt (g) *</span>
                        <input
                          type="number"
                          step="0.001"
                          min="0"
                          formControlName="netWeight"
                          (input)="calculateItemValuation($index)"
                          placeholder="0.000"
                          class="h-8 w-full rounded border border-neutral-300 px-2 text-xs font-bold text-amber-900 outline-none focus:border-amber-500" />
                      </td>
                      <td class="min-w-0 px-0 py-0 lg:px-1.5 lg:py-1.5">
                        <span class="mb-1 block text-[10px] font-semibold text-neutral-500 lg:hidden">Valuation (₹)</span>
                        <input
                          type="number"
                          min="0"
                          formControlName="valuationAmount"
                          placeholder="0"
                          class="h-8 w-full rounded border border-neutral-300 px-2 text-xs font-bold text-amber-900 outline-none focus:border-amber-500" />
                      </td>
                      <td class="flex justify-end px-0 py-0 lg:table-cell lg:px-2 lg:py-1.5 lg:text-right">
                        @if (itemsArray.length > 1 && !previewMode()) {
                          <button
                            type="button"
                            (click)="removePledgedItem($index)"
                            [attr.aria-label]="'Remove ornament ' + ($index + 1)"
                            class="inline-flex cursor-pointer items-center text-rose-600 hover:text-rose-700">
                            <span class="material-icons !text-[18px]">delete</span>
                          </button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Total Collateral Summary Banner -->
            <div class="p-3 bg-amber-50 rounded-lg border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span class="text-neutral-600">Total Gross:</span>
                <span class="ml-1 font-bold text-neutral-900">{{ computedTotalGrossWeight() | number:'1.2-3' }}g</span>
              </div>
              <div>
                <span class="text-neutral-600">Total Net Metal:</span>
                <span class="ml-1 font-bold text-amber-900">{{ computedTotalNetWeight() | number:'1.2-3' }}g</span>
              </div>
              <div>
                <span class="text-neutral-600">Total Valuation:</span>
                <span class="ml-1 font-extrabold text-neutral-950">₹{{ computedTotalValuation() | number:'1.0-0' }}</span>
              </div>
              <div>
                <span class="text-neutral-600">Max Rec. Loan (75% LTV):</span>
                <span class="ml-1 font-bold text-emerald-700">₹{{ computedMaxLoanRecommended() | number:'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <!-- SECTION 3: LOAN TERMS & FINANCIALS -->
          <div class="bg-neutral-50 p-3.5 sm:p-4 rounded-xl border border-neutral-200 space-y-3">
            <h4 class="font-bold text-neutral-900 text-xs uppercase tracking-wide flex items-center">
              <span class="material-icons text-amber-600 mr-1 !text-[18px]">currency_rupee</span>
              3. Loan & Monthly Interest Terms (ऋण राशि एवं मासिक ब्याज)
            </h4>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <span class="block font-semibold text-neutral-700 mb-1">Loan Amount Given (ऋण राशि ₹) *</span>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-neutral-400 font-bold text-xs">₹</span>
                  <input
                    type="number"
                    min="1"
                    formControlName="loanAmount"
                    placeholder="e.g. 75000"
                    class="w-full pl-6 pr-2.5 py-1.5 rounded border border-neutral-300 font-bold text-xs text-neutral-950 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
                </div>
              </div>

              <div>
                <span class="block font-semibold text-neutral-700 mb-1">Monthly Interest Rate (% प्रति माह) *</span>
                <div class="relative">
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    formControlName="interestRateMonthly"
                    placeholder="e.g. 1.5"
                    class="w-full px-2.5 py-1.5 rounded border border-neutral-300 font-semibold text-xs focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
                  <span class="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-neutral-500 text-xs font-semibold">%</span>
                </div>
              </div>

              <div>
                <span class="block font-semibold text-neutral-700 mb-1">Pledge Date (तारीख) *</span>
                <input
                  type="date"
                  formControlName="startDate"
                  class="w-full px-2.5 py-1.5 rounded border border-neutral-300 text-xs focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
              </div>

              <div>
                <span class="block font-semibold text-neutral-700 mb-1">Agreed Due Date (अंतिम देय तारीख)</span>
                <input
                  type="date"
                  formControlName="dueDate"
                  class="w-full px-2.5 py-1.5 rounded border border-neutral-300 text-xs focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
              </div>

              @if (isEditMode()) {
                <div>
                  <span class="block font-semibold text-neutral-700 mb-1">Status (स्थिति) *</span>
                  <select
                    formControlName="status"
                    class="w-full px-2.5 py-1.5 rounded border border-neutral-300 text-xs bg-white focus:border-amber-500 outline-none">
                    <option value="Active">Active (सक्रिय)</option>
                    <option value="Released">Released (छुड़ाया गया)</option>
                    <option value="Defaulted">Defaulted (डिफ़ॉल्ट)</option>
                  </select>
                </div>
              }

              <div class="sm:col-span-2" [class.md:col-span-4]="!isEditMode()" [class.md:col-span-3]="isEditMode()">
                <span class="block font-semibold text-neutral-700 mb-1">Special Terms / Remarks (शर्तें व टिप्पणी)</span>
                <input
                  type="text"
                  formControlName="notes"
                  placeholder="e.g. Interest payable on 10th of every month."
                  class="w-full px-2.5 py-1.5 rounded border border-neutral-300 text-xs focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none" />
              </div>
            </div>

            <!-- Live Monthly Interest Calculation Box -->
            <div class="p-3 bg-neutral-900 text-white rounded-lg flex items-center justify-between text-xs">
              <div class="flex items-center space-x-2">
                <span class="material-icons text-amber-400 !text-[18px]">calculate</span>
                <span>Expected Monthly Interest (मासिक ब्याज कमाई):</span>
              </div>
              <div class="font-extrabold text-amber-300 text-sm">
                ₹{{ computedMonthlyInterest() | number:'1.0-0' }} / month
              </div>
            </div>
          </div>

          </div>
          <!-- Action Footer Buttons -->
          <div class="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              (click)="dismiss.emit()"
              class="px-4 py-2 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition cursor-pointer">
              Cancel
            </button>
            @if (!previewMode()) {
              <button
                type="submit"
                [disabled]="form.invalid || recordImageProcessing() > 0"
                class="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer shadow-md shadow-amber-600/20 disabled:opacity-50">
                <span class="material-icons !text-[18px]">check_circle</span>
                <span>Review Before Save</span>
              </button>
            } @else {
              <button
                type="button"
                (click)="previewMode.set(false)"
                class="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100">
                Back to Edit
              </button>
              <button
                type="button"
                (click)="saveGirwaRecord()"
                [disabled]="recordImageProcessing() > 0"
                class="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50">
                <span class="material-icons !text-[18px]">check_circle</span>
                <span>{{ isEditMode() ? 'Confirm Update' : 'Confirm & Save' }}</span>
              </button>
            }
          </div>
        </form>
      </div>
    </div>
    @if (cameraOpen()) {
      <div class="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">
        <div class="w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl">
          <div class="flex items-center justify-between bg-neutral-900 px-4 py-3 text-white">
            <h4 class="text-sm font-bold">Take Girwa Photo</h4>
            <button type="button" (click)="closeCamera()" aria-label="Close camera" class="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-700 hover:bg-neutral-600">
              <span class="material-icons !text-[18px]">close</span>
            </button>
          </div>
          <div class="relative aspect-video bg-black">
            <video #cameraVideo autoplay muted playsinline class="h-full w-full object-contain"></video>
            @if (cameraError()) {
              <div class="absolute inset-0 flex items-center justify-center bg-neutral-950/90 p-6 text-center text-sm text-white">
                {{ cameraError() }}
              </div>
            } @else if (!cameraReady()) {
              <div class="absolute inset-0 flex items-center justify-center bg-neutral-950/70 text-sm text-white">
                Starting camera…
              </div>
            }
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 p-3">
            @if (availableCameras().length > 1) {
              <select
                [value]="cameraDeviceId()"
                (change)="selectCameraDevice($event)"
                aria-label="Select camera"
                class="max-w-full rounded border border-neutral-300 bg-white px-2 py-2 text-xs text-neutral-700">
                @for (camera of availableCameras(); track camera.deviceId; let idx = $index) {
                  <option [value]="camera.deviceId">{{ camera.label || 'Camera ' + (idx + 1) }}</option>
                }
              </select>
            }
            <div class="flex gap-1">
            <button
                type="button"
                (click)="selectCamera('user')"
                [disabled]="!cameraReady()"
                [attr.aria-pressed]="cameraFacingMode() === 'user'"
                [class]="cameraFacingMode() === 'user' ? 'rounded bg-amber-500 px-3 py-2 text-xs font-bold text-neutral-950' : 'rounded bg-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 disabled:opacity-50'">
                Front
              </button>
              <button
                type="button"
                (click)="selectCamera('environment', rearCaptureInput)"
                [disabled]="!cameraReady()"
                [attr.aria-pressed]="cameraFacingMode() === 'environment'"
                [class]="cameraFacingMode() === 'environment' ? 'rounded bg-amber-500 px-3 py-2 text-xs font-bold text-neutral-950' : 'rounded bg-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 disabled:opacity-50'">
                Rear
              </button>
            </div>
            <div class="flex gap-2">
              <button type="button" (click)="closeCamera()" class="rounded border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100">
                Cancel
              </button>
              <button
                type="button"
                (click)="captureCameraImage()"
                [disabled]="!cameraReady()"
                class="rounded bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50">
                Capture Photo
              </button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Bulk Add Pledged Items Modal -->
    @if (bulkAddOpen()) {
      <div
        class="fixed inset-0 z-[60] bg-black/65 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Bulk add pledged items"
        (click)="closeBulkAddModal()">
        <div
          class="w-full sm:max-w-3xl max-h-[90dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-neutral-300 overflow-hidden native-sheet"
          (click)="$event.stopPropagation()">
          <!-- Modal Header -->
          <div class="bg-neutral-900 text-white px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-lg bg-amber-500 text-neutral-950 flex items-center justify-center shrink-0">
                <span class="material-icons !text-[18px]">playlist_add</span>
              </div>
              <div class="min-w-0">
                <h4 class="font-bold text-sm text-white truncate">Bulk Add Items (एक साथ आभूषण जोड़ें)</h4>
                <p class="text-[11px] text-neutral-400 truncate">Select Gold & Silver items from your Item Categories list</p>
              </div>
            </div>
            <button
              type="button"
              (click)="closeBulkAddModal()"
              aria-label="Close bulk add modal"
              class="w-7 h-7 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0">
              <span class="material-icons !text-[18px]">close</span>
            </button>
          </div>

          <!-- Search, Filter & Default Metal Purity Bar -->
          <div class="p-3 sm:px-5 border-b border-neutral-200 bg-neutral-50 space-y-2.5 shrink-0">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <!-- Search (flex wrapper avoids global input padding overlap) -->
              <div class="flex h-9 w-full sm:w-64 flex-1 sm:flex-none items-center overflow-hidden rounded-lg border border-neutral-300 bg-white px-2.5 focus-within:border-amber-500 focus-within:ring-1 focus-within:ring-amber-500 transition">
                <span class="material-icons text-neutral-400 shrink-0 pointer-events-none leading-none" [style.fontSize.px]="16">search</span>
                <input
                  type="text"
                  [value]="bulkSearchQuery()"
                  (input)="onBulkSearchInput($event)"
                  placeholder="Search Gold or Silver item..."
                  aria-label="Search bulk add items"
                  class="flex-1 min-w-0 bg-transparent border-0 text-xs text-neutral-900 placeholder-neutral-400 outline-none focus:ring-0" />
                @if (bulkSearchQuery()) {
                  <button
                    type="button"
                    (click)="bulkSearchQuery.set('')"
                    class="shrink-0 flex items-center text-neutral-400 hover:text-neutral-600 cursor-pointer"
                    aria-label="Clear bulk search">
                    <span class="material-icons leading-none" [style.fontSize.px]="15">close</span>
                  </button>
                }
              </div>

              <!-- Metal Filter Tabs -->
              <div class="flex items-center rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 h-9 shrink-0">
                <button
                  type="button"
                  (click)="bulkMetalFilter.set('ALL')"
                  [class]="bulkMetalFilter() === 'ALL' ? 'bg-white shadow-xs font-bold text-neutral-900' : 'text-neutral-600'"
                  class="h-8 px-2.5 rounded-md transition cursor-pointer text-[11px] whitespace-nowrap">
                  All
                </button>
                <button
                  type="button"
                  (click)="bulkMetalFilter.set('Gold')"
                  [class]="bulkMetalFilter() === 'Gold' ? 'bg-amber-500 text-neutral-950 font-bold shadow-xs' : 'text-neutral-600'"
                  class="h-8 px-2.5 rounded-md transition cursor-pointer text-[11px] whitespace-nowrap">
                  Gold ({{ bulkFilteredGold().length }})
                </button>
                <button
                  type="button"
                  (click)="bulkMetalFilter.set('Silver')"
                  [class]="bulkMetalFilter() === 'Silver' ? 'bg-slate-700 text-white font-bold shadow-xs' : 'text-neutral-600'"
                  class="h-8 px-2.5 rounded-md transition cursor-pointer text-[11px] whitespace-nowrap">
                  Silver ({{ bulkFilteredSilver().length }})
                </button>
              </div>
            </div>

            <!-- Default Metal Type / Purity Selectors -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <label class="flex items-center gap-2 min-w-0">
                <span class="font-semibold text-amber-800 whitespace-nowrap shrink-0">Default Gold:</span>
                <select
                  [value]="bulkDefaultGoldType()"
                  (change)="onBulkDefaultGoldChange($event)"
                  class="h-8 flex-1 min-w-0 rounded border border-neutral-300 bg-white text-xs text-neutral-800 outline-none focus:border-amber-500">
                  <option value="22K Gold">22K Gold (916 / 22K)</option>
                  <option value="24K Gold">24K Gold (999 Fine)</option>
                  <option value="18K Gold">18K Gold (750 / 18K)</option>
                  <option value="14K Gold">14K Gold (585 / 14K)</option>
                </select>
              </label>
              <label class="flex items-center gap-2 min-w-0">
                <span class="font-semibold text-slate-700 whitespace-nowrap shrink-0">Default Silver:</span>
                <select
                  [value]="bulkDefaultSilverType()"
                  (change)="onBulkDefaultSilverChange($event)"
                  class="h-8 flex-1 min-w-0 rounded border border-neutral-300 bg-white text-xs text-neutral-800 outline-none focus:border-slate-500">
                  <option value="Pure Silver">Pure Silver (999 Fine)</option>
                  <option value="925 Silver">925 Silver (92.5% Sterling)</option>
                </select>
              </label>
            </div>
          </div>

          <!-- Dual Gold & Silver Checklists -->
          <div class="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
            <div [class]="bulkMetalFilter() === 'ALL' ? 'grid grid-cols-1 md:grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'">
              <!-- Gold List -->
              @if (bulkMetalFilter() === 'ALL' || bulkMetalFilter() === 'Gold') {
                <section class="rounded-xl border border-amber-200 bg-white overflow-hidden flex flex-col min-w-0">
                  <div class="px-3 py-1.5 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-2">
                    <label class="flex items-center gap-2 cursor-pointer select-none min-w-0">
                      <input
                        type="checkbox"
                        [checked]="bulkAllGoldSelected()"
                        [indeterminate]="bulkSomeGoldSelected() && !bulkAllGoldSelected()"
                        [disabled]="bulkFilteredGold().length === 0"
                        (change)="toggleBulkSelectAll('Gold', $event)"
                        class="h-4 w-4 accent-amber-500 cursor-pointer shrink-0" />
                      <span class="material-icons text-amber-600 text-sm shrink-0">diamond</span>
                      <span class="text-xs font-extrabold text-neutral-900 truncate">Gold List (सोना)</span>
                    </label>
                    <span class="text-[10px] font-bold text-amber-900 tabular-nums shrink-0">
                      {{ bulkSelectedGoldCount() }} / {{ bulkFilteredGold().length }}
                    </span>
                  </div>
                  @if (bulkFilteredGold().length === 0) {
                    <div class="p-4 text-center text-xs text-neutral-400">No Gold items found.</div>
                  } @else {
                    <ul class="divide-y divide-neutral-100 max-h-56 sm:max-h-[300px] overflow-y-auto overscroll-contain">
                      @for (cat of bulkFilteredGold(); track cat.id) {
                        <li
                          [class]="bulkSelectedIds().has(cat.id) ? 'bg-amber-50/80' : 'hover:bg-neutral-50'"
                          class="px-3 py-1 transition-colors">
                          <label class="flex items-center gap-2.5 cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              [checked]="bulkSelectedIds().has(cat.id)"
                              (change)="toggleBulkItem(cat.id)"
                              class="h-4 w-4 accent-amber-500 cursor-pointer shrink-0" />
                            <span
                              [class]="bulkSelectedIds().has(cat.id) ? 'font-bold text-amber-950' : 'font-medium text-neutral-800'"
                              class="text-xs flex-1 min-w-0 break-words sm:truncate">
                              {{ cat.name }}
                            </span>
                            @if (existingItemNamesLower().has(cat.name.trim().toLowerCase())) {
                              <span class="px-1.5 py-0.5 rounded bg-neutral-100 text-[9px] font-semibold text-neutral-500 shrink-0">
                                Added
                              </span>
                            }
                          </label>
                        </li>
                      }
                    </ul>
                  }
                </section>
              }

              <!-- Silver List -->
              @if (bulkMetalFilter() === 'ALL' || bulkMetalFilter() === 'Silver') {
                <section class="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col min-w-0">
                  <div class="px-3 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <label class="flex items-center gap-2 cursor-pointer select-none min-w-0">
                      <input
                        type="checkbox"
                        [checked]="bulkAllSilverSelected()"
                        [indeterminate]="bulkSomeSilverSelected() && !bulkAllSilverSelected()"
                        [disabled]="bulkFilteredSilver().length === 0"
                        (change)="toggleBulkSelectAll('Silver', $event)"
                        class="h-4 w-4 accent-slate-700 cursor-pointer shrink-0" />
                      <span class="material-icons text-slate-600 text-sm shrink-0">filter_vintage</span>
                      <span class="text-xs font-extrabold text-neutral-900 truncate">Silver List (चांदी)</span>
                    </label>
                    <span class="text-[10px] font-bold text-slate-700 tabular-nums shrink-0">
                      {{ bulkSelectedSilverCount() }} / {{ bulkFilteredSilver().length }}
                    </span>
                  </div>
                  @if (bulkFilteredSilver().length === 0) {
                    <div class="p-4 text-center text-xs text-neutral-400">No Silver items found.</div>
                  } @else {
                    <ul class="divide-y divide-neutral-100 max-h-56 sm:max-h-[300px] overflow-y-auto overscroll-contain">
                      @for (cat of bulkFilteredSilver(); track cat.id) {
                        <li
                          [class]="bulkSelectedIds().has(cat.id) ? 'bg-slate-100/80' : 'hover:bg-neutral-50'"
                          class="px-3 py-1 transition-colors">
                          <label class="flex items-center gap-2.5 cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              [checked]="bulkSelectedIds().has(cat.id)"
                              (change)="toggleBulkItem(cat.id)"
                              class="h-4 w-4 accent-slate-700 cursor-pointer shrink-0" />
                            <span
                              [class]="bulkSelectedIds().has(cat.id) ? 'font-bold text-slate-950' : 'font-medium text-neutral-800'"
                              class="text-xs flex-1 min-w-0 break-words sm:truncate">
                              {{ cat.name }}
                            </span>
                            @if (existingItemNamesLower().has(cat.name.trim().toLowerCase())) {
                              <span class="px-1.5 py-0.5 rounded bg-neutral-100 text-[9px] font-semibold text-neutral-500 shrink-0">
                                Added
                              </span>
                            }
                          </label>
                        </li>
                      }
                    </ul>
                  }
                </section>
              }
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-4 py-3 sm:px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3 border-t border-neutral-200 bg-neutral-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0">
            <div class="flex items-center justify-between sm:justify-start gap-3 text-xs">
              <span class="font-bold text-neutral-800 tabular-nums">{{ bulkSelectedIds().size }} selected</span>
              @if (bulkSelectedIds().size > 0) {
                <button
                  type="button"
                  (click)="clearBulkSelection()"
                  class="text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer">
                  Clear
                </button>
              }
            </div>

            <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
              <button
                type="button"
                (click)="closeBulkAddModal()"
                class="h-9 px-4 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-700 cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                (click)="applyBulkAddItems()"
                [disabled]="bulkSelectedIds().size === 0"
                class="h-9 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-neutral-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer">
                <span class="material-icons !text-[16px]">playlist_add_check</span>
                <span>Add {{ bulkSelectedIds().size }} Selected Item{{ bulkSelectedIds().size === 1 ? '' : 's' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class GirwaModal implements OnInit, OnDestroy {
  @ViewChild('cameraVideo') private cameraVideo?: ElementRef<HTMLVideoElement>;

  readonly service = inject(JewelleryService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  readonly record = input<GirwaRecord | null>(null);
  readonly customerPreset = input<Pick<GirwaRecord, 'customerId' | 'customerName' | 'customerPhone' | 'customerAddress'> | null>(null);
  readonly dismiss = output<void>();
  readonly saved = output<GirwaRecord>();

  readonly existingCustomers = computed(() => this.service.customers());
  readonly isEditMode = computed(() => !!this.record());
  readonly previewMode = signal(false);
  readonly activeItemDropdownIndex = signal<number | null>(null);
  readonly itemDropdownPosition = signal<{ top: number; left: number; width: number } | null>(null);

  // Bulk Add Items Picker state
  readonly bulkAddOpen = signal<boolean>(false);
  readonly bulkSearchQuery = signal<string>('');
  readonly bulkMetalFilter = signal<'ALL' | 'Gold' | 'Silver'>('ALL');
  readonly bulkSelectedIds = signal<Set<string>>(new Set());
  readonly bulkDefaultGoldType = signal<MetalType>('22K Gold');
  readonly bulkDefaultSilverType = signal<MetalType>('Pure Silver');
  readonly existingItemNamesLower = signal<Set<string>>(new Set());

  readonly bulkFilteredGold = computed(() => this.filterBulkCategories('Gold'));
  readonly bulkFilteredSilver = computed(() => this.filterBulkCategories('Silver'));

  readonly bulkSelectedGoldCount = computed(() =>
    this.bulkFilteredGold().filter(cat => this.bulkSelectedIds().has(cat.id)).length
  );
  readonly bulkSelectedSilverCount = computed(() =>
    this.bulkFilteredSilver().filter(cat => this.bulkSelectedIds().has(cat.id)).length
  );
  readonly bulkAllGoldSelected = computed(
    () => this.bulkFilteredGold().length > 0 && this.bulkSelectedGoldCount() === this.bulkFilteredGold().length
  );
  readonly bulkSomeGoldSelected = computed(() => this.bulkSelectedGoldCount() > 0);
  readonly bulkAllSilverSelected = computed(
    () => this.bulkFilteredSilver().length > 0 && this.bulkSelectedSilverCount() === this.bulkFilteredSilver().length
  );
  readonly bulkSomeSilverSelected = computed(() => this.bulkSelectedSilverCount() > 0);

  readonly popularJewelleryItems = [
    'Payal', 'Pajeb', 'Kadi', 'Aawale', 'Bichiya', 'Chhalla', 'Jhanjar', 'Todi',
    'Kada', 'Chudi', 'Bangadi', 'Patla', 'Bracelet', 'Anguthi', 'Ring', 'Hathphool',
    'Chain', 'Kanthi', 'Haar', 'Mala', 'Locket', 'Mangalsutra', 'Tanmaniya', 'Bali',
    'Jhumki', 'Tops', 'Karnphool', 'Nath', 'Nathni', 'Laung', 'Borla', 'Maang Tika',
    'Matha Patti', 'Murki', 'Coin', 'Silver Coin', 'Lucky', 'Gents Kada', 'Gents Chain',
    'Gents Ring', 'Baby Kada', 'Baby Payal', 'Baby Bichiya', 'Dori Locket', 'Pendant'
  ];

  readonly recordImageError = signal<string | null>(null);
  readonly recordImageProcessing = signal<number>(0);
  readonly cameraOpen = signal<boolean>(false);
  readonly cameraReady = signal<boolean>(false);
  readonly cameraError = signal<string | null>(null);
  readonly cameraFacingMode = signal<'user' | 'environment'>('environment');
  readonly availableCameras = signal<MediaDeviceInfo[]>([]);
  readonly cameraDeviceId = signal<string>('');
  private readonly temporaryImageUrls = new Set<string>();
  private cameraStream: MediaStream | null = null;

  readonly form = new FormGroup({
    customerId: new FormControl<string | null>(null),
    customerName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    customerPhone: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    customerAddress: new FormControl<string>('', { nonNullable: true }),
    customerAadhaar: new FormControl<string>('', { nonNullable: true }),
    recordImages: new FormControl<string[]>([], { nonNullable: true }),
    items: new FormArray<FormGroup>([]),
    loanAmount: new FormControl<number>(50000, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    interestRateMonthly: new FormControl<number>(1.5, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
    startDate: new FormControl<string>(new Date().toISOString().split('T')[0], { nonNullable: true, validators: [Validators.required] }),
    dueDate: new FormControl<string>('', { nonNullable: true }),
    status: new FormControl<GirwaStatus>('Active', { nonNullable: true }),
    notes: new FormControl<string>('', { nonNullable: true })
  });

  get itemsArray(): FormArray<FormGroup> {
    return this.form.get('items') as FormArray<FormGroup>;
  }

  ngOnInit() {
    const existing = this.record();
    if (existing) {
      this.form.patchValue({
        customerId: existing.customerId ?? this.findCustomerIdByPhone(existing.customerPhone) ?? null,
        customerName: existing.customerName,
        customerPhone: existing.customerPhone,
        customerAddress: existing.customerAddress || '',
        customerAadhaar: existing.customerAadhaar || '',
        recordImages: existing.image ? [existing.image] : existing.images?.[0] ? [existing.images[0]] : [],
        loanAmount: existing.loanAmount,
        interestRateMonthly: existing.interestRateMonthly,
        startDate: existing.startDate,
        dueDate: existing.dueDate || '',
        status: existing.status,
        notes: existing.notes || ''
      });

      existing.items.forEach(item => {
        this.itemsArray.push(this.createItemFormGroup(item));
      });
      if (this.itemsArray.length === 0) this.addPledgedItem();
    } else {
      const preset = this.customerPreset();
      if (preset) {
        this.form.patchValue({
          customerId: preset.customerId ?? this.findCustomerIdByPhone(preset.customerPhone) ?? null,
          customerName: preset.customerName,
          customerPhone: preset.customerPhone,
          customerAddress: preset.customerAddress || ''
        });
      }
      this.addPledgedItem();
    }
  }

  ngOnDestroy() {
    this.cameraOpen.set(false);
    this.stopCamera();
    this.temporaryImageUrls.forEach(url => URL.revokeObjectURL(url));
    this.temporaryImageUrls.clear();
  }

  createItemFormGroup(initial?: GirwaItem): FormGroup {
    return new FormGroup({
      itemName: new FormControl<string>(initial?.itemName || '', { nonNullable: true, validators: [Validators.required] }),
      metalType: new FormControl<MetalType>(initial?.metalType || '22K Gold', { nonNullable: true, validators: [Validators.required] }),
      purity: new FormControl<string>(initial?.purity || '916 / 22K', { nonNullable: true }),
      grossWeight: new FormControl<number>(initial?.grossWeight || 0, { nonNullable: true, validators: [Validators.required, Validators.min(0.001)] }),
      netWeight: new FormControl<number>(initial?.netWeight || 0, { nonNullable: true, validators: [Validators.required, Validators.min(0.001)] }),
      valuationAmount: new FormControl<number>(initial?.valuationAmount || 0, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
      itemDescription: new FormControl<string>(initial?.itemDescription || '', { nonNullable: true })
    });
  }

  addPledgedItem() {
    this.closeItemDropdown();
    this.itemsArray.push(this.createItemFormGroup());
    this.changeDetectorRef.markForCheck();
  }

  private filterBulkCategories(metal: 'Gold' | 'Silver'): ItemCategory[] {
    const q = this.bulkSearchQuery().toLowerCase().trim();
    return this.service.itemCategories().filter(cat => {
      if (cat.metal !== metal) return false;
      if (!q) return true;
      return cat.name.toLowerCase().includes(q) || (cat.notes?.toLowerCase().includes(q) ?? false);
    });
  }

  private getDefaultPurityForMetal(metal: MetalType): string {
    if (metal === '24K Gold') return '999 Fine';
    if (metal === '22K Gold') return '916 / 22K';
    if (metal === '18K Gold') return '750 / 18K';
    if (metal === '14K Gold') return '585 / 14K';
    if (metal === '925 Silver') return '92.5% Sterling';
    if (metal === 'Pure Silver') return '999 Fine';
    if (metal === 'Platinum') return '950 Platinum';
    return '';
  }

  openBulkAddModal() {
    this.closeItemDropdown();
    const existing = new Set<string>();
    this.itemsArray.controls.forEach(c => {
      const name = String(c.get('itemName')?.value || '').trim().toLowerCase();
      if (name) existing.add(name);
    });
    this.existingItemNamesLower.set(existing);
    this.bulkSearchQuery.set('');
    this.bulkMetalFilter.set('ALL');
    this.bulkSelectedIds.set(new Set());
    this.bulkAddOpen.set(true);
  }

  closeBulkAddModal() {
    this.bulkAddOpen.set(false);
  }

  onBulkSearchInput(event: Event) {
    this.bulkSearchQuery.set((event.target as HTMLInputElement).value);
  }

  onBulkDefaultGoldChange(event: Event) {
    this.bulkDefaultGoldType.set((event.target as HTMLSelectElement).value as MetalType);
  }

  onBulkDefaultSilverChange(event: Event) {
    this.bulkDefaultSilverType.set((event.target as HTMLSelectElement).value as MetalType);
  }

  toggleBulkItem(id: string) {
    this.bulkSelectedIds.update(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  toggleBulkSelectAll(metal: 'Gold' | 'Silver', event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const list = metal === 'Gold' ? this.bulkFilteredGold() : this.bulkFilteredSilver();
    this.bulkSelectedIds.update(current => {
      const next = new Set(current);
      list.forEach(cat => {
        if (checked) next.add(cat.id);
        else next.delete(cat.id);
      });
      return next;
    });
  }

  clearBulkSelection() {
    this.bulkSelectedIds.set(new Set());
  }

  applyBulkAddItems() {
    const selectedIds = this.bulkSelectedIds();
    if (selectedIds.size === 0) return;

    const categories = this.service.itemCategories().filter(cat => selectedIds.has(cat.id));
    if (categories.length === 0) return;

    // Replace the default single empty row so users don't end up with a stray blank item
    if (this.itemsArray.length === 1) {
      const first = this.itemsArray.at(0);
      const isBlank =
        !String(first.get('itemName')?.value || '').trim() &&
        Number(first.get('grossWeight')?.value || 0) === 0 &&
        Number(first.get('netWeight')?.value || 0) === 0 &&
        Number(first.get('valuationAmount')?.value || 0) === 0;
      if (isBlank) {
        this.itemsArray.removeAt(0);
      }
    }

    categories.forEach(cat => {
      const metalType = cat.metal === 'Gold' ? this.bulkDefaultGoldType() : this.bulkDefaultSilverType();
      this.itemsArray.push(
        this.createItemFormGroup({
          itemName: cat.name,
          metalType,
          purity: this.getDefaultPurityForMetal(metalType),
          grossWeight: 0,
          netWeight: 0,
          valuationAmount: 0,
          itemDescription: ''
        })
      );
    });

    this.service.showToast(`Added ${categories.length} item${categories.length === 1 ? '' : 's'} to pledged list.`);
    this.bulkAddOpen.set(false);
    this.changeDetectorRef.markForCheck();
  }

  removePledgedItem(index: number) {
    if (this.itemsArray.length > 1) {
      this.closeItemDropdown();
      this.itemsArray.removeAt(index);
      this.changeDetectorRef.markForCheck();
    }
  }

  toggleItemDropdown(index: number, event: Event) {
    if (this.activeItemDropdownIndex() === index) {
      this.closeItemDropdown();
      return;
    }

    const trigger = event.currentTarget as HTMLElement;
    const rect = trigger.getBoundingClientRect();
    this.itemDropdownPosition.set({ top: rect.bottom, left: rect.left, width: rect.width });
    this.activeItemDropdownIndex.set(index);
  }

  closeItemDropdown() {
    this.activeItemDropdownIndex.set(null);
    this.itemDropdownPosition.set(null);
  }

  selectPledgedItem(group: FormGroup, name: string) {
    group.get('itemName')?.setValue(name);
    this.closeItemDropdown();
  }

  onSelectExistingCustomer(event: Event) {
    const custId = (event.target as HTMLSelectElement).value;
    if (!custId) {
      this.form.patchValue({
        customerId: null,
        customerName: '',
        customerPhone: '',
        customerAddress: '',
        customerAadhaar: ''
      });
      return;
    }
    const cust = this.service.customers().find(c => c.id === custId);
    if (cust) {
      this.form.patchValue({
        customerId: cust.id,
        customerName: cust.name,
        customerPhone: cust.phone,
        customerAddress: cust.address || '',
        customerAadhaar: ''
      });
    }
  }

  async onRecordImagesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    this.recordImageError.set(null);
    if (!file.type.startsWith('image/')) {
      this.recordImageError.set('Please select a valid image file.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    this.temporaryImageUrls.add(previewUrl);
    this.releaseTemporaryImage(this.form.controls.recordImages.value[0] || '');
    this.form.controls.recordImages.setValue([previewUrl]);
    this.recordImageProcessing.update(count => count + 1);

    const image = await this.readAndResizeImage(file);
    if (this.form.controls.recordImages.value[0] === previewUrl) {
      if (image) {
        this.form.controls.recordImages.setValue([image]);
      } else {
        this.form.controls.recordImages.setValue([]);
        this.recordImageError.set('Unable to read the selected image.');
      }
    }

    this.releaseTemporaryImage(previewUrl);
    this.recordImageProcessing.update(count => Math.max(0, count - 1));
  }

  private addRecordImage(image: string) {
    this.releaseTemporaryImage(this.form.controls.recordImages.value[0] || '');
    this.form.controls.recordImages.setValue([image]);
    this.recordImageError.set(null);
  }

  async openCamera(deviceId?: string, exactFacingMode = false) {
    this.cameraOpen.set(true);
    this.cameraReady.set(false);
    this.cameraError.set(null);
    this.stopCamera();

    if (!navigator.mediaDevices?.getUserMedia) {
      this.cameraError.set('Camera access is unavailable. Use HTTPS or localhost and allow camera permission.');
      return;
    }

    try {
      const videoConstraints: MediaTrackConstraints = deviceId
        ? { deviceId: { exact: deviceId } }
        : exactFacingMode
          ? { facingMode: { exact: this.cameraFacingMode() } }
          : { facingMode: { ideal: this.cameraFacingMode() } };
      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false
      });
      if (!this.cameraOpen()) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      this.cameraStream = stream;
      this.cameraDeviceId.set(stream.getVideoTracks()[0]?.getSettings().deviceId || deviceId || '');
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      const video = this.cameraVideo?.nativeElement;
      if (!video) throw new Error('Camera preview could not be initialized.');
      video.srcObject = stream;
      await video.play();
      this.availableCameras.set(
        (await navigator.mediaDevices.enumerateDevices()).filter(device => device.kind === 'videoinput')
      );
      this.cameraReady.set(true);
    } catch (error) {
      this.stopCamera();
      if (this.cameraOpen()) this.cameraError.set(this.getCameraErrorMessage(error));
    }
  }

  async selectCamera(facingMode: 'user' | 'environment', rearCaptureInput?: HTMLInputElement) {
    if (!this.cameraReady()) return;
    const cameras = this.availableCameras();
    if (facingMode === 'environment' && cameras.length <= 1 && rearCaptureInput) {
      this.closeCamera();
      rearCaptureInput.click();
      return;
    }

    const currentDeviceId = this.cameraStream?.getVideoTracks()[0]?.getSettings().deviceId;
    const currentCamera = cameras.find(camera => camera.deviceId === currentDeviceId);
    const facingLabel = facingMode === 'user'
      ? /front|user|integrated|built.?in|internal|facetime/i
      : /back|rear|environment|world/i;
    if (currentCamera && facingLabel.test(currentCamera.label)) {
      this.cameraFacingMode.set(facingMode);
      return;
    }

    const targetCamera = cameras.find(camera => camera.deviceId !== currentDeviceId && facingLabel.test(camera.label))
      ?? (cameras.length > 1 ? cameras.find(camera => camera.deviceId !== currentDeviceId) : undefined);
    this.cameraFacingMode.set(facingMode);
    await this.openCamera(targetCamera?.deviceId, !targetCamera);
  }

  async selectCameraDevice(event: Event) {
    const deviceId = (event.target as HTMLSelectElement).value;
    if (!deviceId || deviceId === this.cameraDeviceId()) return;
    await this.openCamera(deviceId);
  }

  captureCameraImage() {
    const video = this.cameraVideo?.nativeElement;
    if (!video || !video.videoWidth || !video.videoHeight) {
      this.cameraError.set('Camera is still starting. Please wait and try again.');
      return;
    }

    const scale = Math.min(1, 800 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) {
      this.cameraError.set('Unable to capture an image from the camera.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    this.addRecordImage(canvas.toDataURL('image/jpeg', 0.82));
    this.closeCamera();
  }

  closeCamera() {
    this.cameraOpen.set(false);
    this.cameraReady.set(false);
    this.cameraError.set(null);
    this.stopCamera();
  }

  private stopCamera() {
    this.cameraStream?.getTracks().forEach(track => track.stop());
    this.cameraStream = null;
    const video = this.cameraVideo?.nativeElement;
    if (video) video.srcObject = null;
  }

  private getCameraErrorMessage(error: unknown): string {
    if (error instanceof DOMException) {
      if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
        return 'Camera permission was denied. Allow camera access in your browser settings and try again.';
      }
      if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        return 'No camera was found on this device.';
      }
      if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        return 'The camera is already in use by another application.';
      }
      if (error.name === 'OverconstrainedError') {
        return 'The selected camera is unavailable. Try the other camera option.';
      }
    }
    return error instanceof Error ? error.message : 'Unable to start the camera.';
  }

  private releaseTemporaryImage(url: string) {
    if (this.temporaryImageUrls.delete(url)) URL.revokeObjectURL(url);
  }

  private readAndResizeImage(file: File): Promise<string | null> {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          resolve(null);
          return;
        }

        const image = new Image();
        image.onload = () => {
          const scale = Math.min(1, 800 / Math.max(image.width, image.height));
          const width = Math.max(1, Math.round(image.width * scale));
          const height = Math.max(1, Math.round(image.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext('2d');
          if (!context) {
            resolve(null);
            return;
          }
          context.drawImage(image, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        image.onerror = () => resolve(null);
        image.src = reader.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  clearCustomerLink(): void {
    this.form.controls.customerId.setValue(null);
  }

  private findCustomerIdByPhone(phone: string): string | undefined {
    const digits = phone.replace(/\D/g, '');
    const normalizedPhone = digits.length > 10 ? digits.slice(-10) : digits;
    if (normalizedPhone.length < 7) return undefined;
    return this.service.customers().find(customer => {
      const customerDigits = customer.phone.replace(/\D/g, '');
      return (customerDigits.length > 10 ? customerDigits.slice(-10) : customerDigits) === normalizedPhone;
    })?.id;
  }

  onMetalTypeChange(index: number) {
    const group = this.itemsArray.at(index);
    if (!group) return;
    const metal = group.get('metalType')?.value as MetalType;
    let defaultPurity = '916 / 22K';
    if (metal === '24K Gold') defaultPurity = '999 Fine';
    else if (metal === '22K Gold') defaultPurity = '916 / 22K';
    else if (metal === '18K Gold') defaultPurity = '750 / 18K';
    else if (metal === '14K Gold') defaultPurity = '585 / 14K';
    else if (metal === '925 Silver') defaultPurity = '92.5% Sterling';
    else if (metal === 'Pure Silver') defaultPurity = '999 Fine';
    else if (metal === 'Platinum') defaultPurity = '950 Platinum';
    group.patchValue({ purity: defaultPurity });
    this.calculateItemValuation(index);
  }

  onWeightInput(index: number) {
    const group = this.itemsArray.at(index);
    if (!group) return;
    const gross = Number(group.get('grossWeight')?.value || 0);
    const currentNet = Number(group.get('netWeight')?.value || 0);
    if (currentNet === 0 || currentNet > gross) {
      group.patchValue({ netWeight: gross });
    }
    this.calculateItemValuation(index);
  }

  calculateItemValuation(index: number) {
    const group = this.itemsArray.at(index);
    if (!group) return;
    const metal = group.get('metalType')?.value as MetalType;
    const netWeight = Number(group.get('netWeight')?.value || 0);
    const settings = this.service.settings();

    let ratePerGram = settings.goldRate22k / 10;
    if (metal === '24K Gold') ratePerGram = settings.goldRate24k / 10;
    else if (metal === '22K Gold') ratePerGram = settings.goldRate22k / 10;
    else if (metal === '18K Gold') ratePerGram = Math.round(settings.goldRate22k / 10 * 0.82);
    else if (metal === '14K Gold') ratePerGram = Math.round(settings.goldRate22k / 10 * 0.64);
    else if (metal === '925 Silver') ratePerGram = Math.round(settings.silverRate / 10 * 0.925);
    else if (metal === 'Pure Silver') ratePerGram = settings.silverRate / 10;
    else if (metal === 'Platinum') ratePerGram = Math.round(settings.goldRate22k / 10 * 0.55);
    else if (metal === 'Brass/Alloy') ratePerGram = 100;

    const estimated = Math.round(netWeight * ratePerGram);
    group.patchValue({ valuationAmount: estimated });
  }

  computedTotalGrossWeight(): number {
    return this.itemsArray.controls.reduce((sum, c) => sum + Number(c.get('grossWeight')?.value || 0), 0);
  }

  computedTotalNetWeight(): number {
    return this.itemsArray.controls.reduce((sum, c) => sum + Number(c.get('netWeight')?.value || 0), 0);
  }

  computedTotalValuation(): number {
    return this.itemsArray.controls.reduce((sum, c) => sum + Number(c.get('valuationAmount')?.value || 0), 0);
  }

  computedMaxLoanRecommended(): number {
    return Math.round(this.computedTotalValuation() * 0.75);
  }

  computedMonthlyInterest(): number {
    const loan = Number(this.form.get('loanAmount')?.value || 0);
    const rate = Number(this.form.get('interestRateMonthly')?.value || 0);
    return Math.round((loan * rate) / 100);
  }

  onSubmit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.recordImageProcessing() > 0) return;

    this.closeItemDropdown();
    this.previewMode.set(true);
  }

  saveGirwaRecord() {
    if (this.form.invalid || this.recordImageProcessing() > 0) return;

    const val = this.form.getRawValue();
    const items: GirwaItem[] = this.itemsArray.controls.map(c => ({
      itemName: c.get('itemName')?.value,
      metalType: c.get('metalType')?.value,
      purity: c.get('purity')?.value,
      grossWeight: Number(c.get('grossWeight')?.value || 0),
      netWeight: Number(c.get('netWeight')?.value || 0),
      valuationAmount: Number(c.get('valuationAmount')?.value || 0),
      itemDescription: c.get('itemDescription')?.value || undefined
    }));

    const totalGross = items.reduce((s, i) => s + i.grossWeight, 0);
    const totalNet = items.reduce((s, i) => s + i.netWeight, 0);
    const totalVal = items.reduce((s, i) => s + i.valuationAmount, 0);

    const existing = this.record();
    if (existing) {
      this.service.updateGirwa(existing.id, {
        customerId: val.customerId || this.findCustomerIdByPhone(val.customerPhone),
        customerName: val.customerName,
        customerPhone: val.customerPhone,
        customerAddress: val.customerAddress || undefined,
        customerAadhaar: val.customerAadhaar || undefined,
        image: val.recordImages[0] || undefined,
        images: val.recordImages.length ? val.recordImages : undefined,
        items,
        totalGrossWeight: totalGross,
        totalNetWeight: totalNet,
        totalValuation: totalVal,
        loanAmount: Number(val.loanAmount),
        interestRateMonthly: Number(val.interestRateMonthly),
        startDate: val.startDate,
        dueDate: val.dueDate || undefined,
        status: val.status,
        notes: val.notes || undefined
      });
      this.dismiss.emit();
    } else {
      const created = this.service.addGirwa({
        customerId: val.customerId || this.findCustomerIdByPhone(val.customerPhone),
        customerName: val.customerName,
        customerPhone: val.customerPhone,
        customerAddress: val.customerAddress || undefined,
        customerAadhaar: val.customerAadhaar || undefined,
        image: val.recordImages[0] || undefined,
        images: val.recordImages.length ? val.recordImages : undefined,
        items,
        totalGrossWeight: totalGross,
        totalNetWeight: totalNet,
        totalValuation: totalVal,
        loanAmount: Number(val.loanAmount),
        interestRateMonthly: Number(val.interestRateMonthly),
        startDate: val.startDate,
        dueDate: val.dueDate || undefined,
        status: 'Active',
        notes: val.notes || undefined
      });
      this.saved.emit(created);
    }
  }
}
