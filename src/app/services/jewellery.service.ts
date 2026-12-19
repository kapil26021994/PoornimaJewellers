import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AppTheme, Product, Sale, Purchase, Customer, Supplier, Expense, ShopSettings, GirwaRecord, GirwaInterestPayment, ItemCategory, ItemCategoryMetal } from '../models/jewellery.model';

const ITEM_CATEGORIES_STORAGE_KEY = 'purnima_item_categories_v1';

const DEFAULT_GOLD_CATEGORIES = [
  'Gold ring(mens/ladies)',
  'Gold pendal',
  'Gold Dana',
  'Gold necklace',
  'Gold tops',
  'Gold chain',
  'Sui dhaga',
  'Rani haar',
  'Katori',
  'Bali',
  'Nath',
  'Bangles',
  'Jhumki',
  'Jhela',
  'Rakh di',
  'Jhodha nath',
  'Baju bandh',
  'Tada',
  'Suliye',
  'Locket',
  'Pochi',
  'Murkhi',
  'Kudak',
  'Aadh',
  'Tika',
  'Mangal sutra',
  '24 carat coin',
  'Kaan chain',
  'Loong',
  'Gold Bracklate'
];

const DEFAULT_SILVER_CATEGORIES = [
  'Payal',
  'Bichiya',
  'Fancy Kandora',
  'Motiya kandora',
  'Jhumka',
  'Bachkani kadde',
  'Chandi chain',
  'Chandi mangal sutra',
  'Chandi chudi',
  'Chandi nariya',
  'Bachkani chudi',
  'Chandi locket',
  'Chandi breclet',
  'Awala',
  'Poli Kadi',
  'Haath phool',
  'Pole Tanke',
  'Chandi ring',
  'Chandi Kada',
  'Chandi murti',
  'Chandi ka haay,chaku,bijasan',
  'Chandi bali',
  'Chadi machi jode'
];

function createDefaultItemCategories(): ItemCategory[] {
  const now = new Date().toISOString().split('T')[0];
  const gold: ItemCategory[] = DEFAULT_GOLD_CATEGORIES.map((name, i) => ({
    id: `cat_g_${i + 1}`,
    name,
    metal: 'Gold',
    selected: false,
    createdAt: now,
    updatedAt: now
  }));
  const silver: ItemCategory[] = DEFAULT_SILVER_CATEGORIES.map((name, i) => ({
    id: `cat_s_${i + 1}`,
    name,
    metal: 'Silver',
    selected: false,
    createdAt: now,
    updatedAt: now
  }));
  return [...gold, ...silver];
}

interface LiveRatesResponse {
  goldRate24k: number;
  goldRate22k: number;
  silverRate: number;
  xauUsd?: number;
  xagUsd?: number;
  usdInr?: number;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class JewelleryService {
  private readonly platformId = inject(PLATFORM_ID);
  
  // Global Quick Action Modal Signals accessible from any tab
  readonly isQuickSaleModalOpen = signal<boolean>(false);
  readonly isQuickPurchaseModalOpen = signal<boolean>(false);
  readonly isQuickExpenseModalOpen = signal<boolean>(false);

  // Signals for state
  private productsSignal = signal<Product[]>([
    {
      id: 'p1',
      name: 'Royal Bridal Gold Necklace Set',
      code: 'JWL-G-1001',
      category: 'Gold',
      metalType: '22K Gold',
      purity: '916 Hallmarked',
      grossWeight: 54.5,
      netWeight: 52.0,
      stoneWeight: 2.5,
      makingCharges: 45000,
      purchasePrice: 320000,
      jewelleryRate: 6650,
      sellingPrice: 395000,
      quantity: 2,
      minStockThreshold: 3,
      image: '/images/p1.jpg',
      videoUrl: '/videos/reel-p1.mp4',
      videoLabel: 'Showroom Reel',
      createdAt: '2026-02-01'
    },
    {
      id: 'p2',
      name: 'Solitaire Diamond Engagement Ring',
      code: 'JWL-D-2001',
      category: 'Diamond',
      metalType: '18K Gold',
      purity: '750 Hallmarked',
      grossWeight: 4.8,
      netWeight: 4.2,
      stoneWeight: 0.6,
      makingCharges: 15000,
      purchasePrice: 95000,
      jewelleryRate: 7250,
      sellingPrice: 135000,
      quantity: 5,
      minStockThreshold: 3,
      image: '/images/p2.jpg',
      videoUrl: '/videos/reel-p2.mp4',
      videoLabel: 'Showroom Reel',
      createdAt: '2026-02-03'
    },
    {
      id: 'p3',
      name: 'Traditional Antique Jhumka Earrings',
      code: 'JWL-G-1002',
      category: 'Gold',
      metalType: '22K Gold',
      purity: '916 Hallmarked',
      grossWeight: 22.4,
      netWeight: 21.0,
      stoneWeight: 1.4,
      makingCharges: 12000,
      purchasePrice: 130000,
      jewelleryRate: 6650,
      sellingPrice: 158000,
      quantity: 3,
      minStockThreshold: 4,
      image: '/images/p3.jpg',
      videoUrl: '/videos/reel-p3.mp4',
      videoLabel: 'Showroom Reel',
      createdAt: '2026-02-05'
    },
    {
      id: 'p4',
      name: 'Sterling Silver Filigree Payal (Anklets)',
      code: 'JWL-S-3001',
      category: 'Silver',
      metalType: '925 Silver',
      purity: 'Sterling 925',
      grossWeight: 85.0,
      netWeight: 85.0,
      stoneWeight: 0,
      makingCharges: 2500,
      purchasePrice: 7000,
      jewelleryRate: 92.5,
      sellingPrice: 11500,
      quantity: 8,
      minStockThreshold: 4,
      image: '/images/p4.jpg',
      videoUrl: '/videos/reel-p4.mp4',
      videoLabel: 'Showroom Reel',
      createdAt: '2026-02-08'
    },
    {
      id: 'p5',
      name: 'Temple Laxmi Coin Haram',
      code: 'JWL-G-1003',
      category: 'Gold',
      metalType: '22K Gold',
      purity: '916 Hallmarked',
      grossWeight: 78.0,
      netWeight: 76.5,
      stoneWeight: 1.5,
      makingCharges: 60000,
      purchasePrice: 480000,
      jewelleryRate: 6650,
      sellingPrice: 585000,
      quantity: 1,
      minStockThreshold: 2,
      image: '/images/p5.jpg',
      videoUrl: '/videos/reel-p5.mp4',
      videoLabel: 'Showroom Reel',
      createdAt: '2026-02-10'
    },
    {
      id: 'p6',
      name: 'Zircon Designer Party Bracelet',
      code: 'JWL-A-4001',
      category: 'Artificial',
      metalType: 'Brass/Alloy',
      purity: 'Micro Gold Plated',
      grossWeight: 35.0,
      netWeight: 30.0,
      stoneWeight: 5.0,
      makingCharges: 1000,
      purchasePrice: 1500,
      jewelleryRate: 120,
      sellingPrice: 3800,
      quantity: 12,
      minStockThreshold: 5,
      image: '/images/p6.jpg',
      videoUrl: '/videos/reel-p6.mp4',
      videoLabel: 'Showroom Reel',
      createdAt: '2026-02-12'
    }
  ]);

  private static dateDaysAgo(daysAgo: number, timeStr: string): string {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${timeStr}`;
  }

  private salesSignal = signal<Sale[]>([
    {
      id: 's1',
      invoiceNo: 'INV-2026-007',
      customerName: 'Priya Sharma',
      customerPhone: '+91 98765 43210',
      billType: 'GST',
      items: [
        {
          productId: 'p2',
          productName: 'Solitaire Diamond Engagement Ring',
          productCode: 'JWL-D-2001',
          quantity: 1,
          grossWeight: 4.8,
          netWeight: 4.2,
          weight: 4.2,
          unitPrice: 135000,
          discount: 5000,
          total: 130000
        }
      ],
      subtotal: 130000,
      discountTotal: 5000,
      gstRate: 3,
      gstAmount: 3900,
      grandTotal: 133900,
      paymentMode: 'UPI',
      date: JewelleryService.dateDaysAgo(0, '14:30'),
      status: 'Completed'
    },
    {
      id: 's2',
      invoiceNo: 'INV-2026-006',
      customerName: 'Rajesh Verma',
      customerPhone: '+91 91234 56789',
      billType: 'GST',
      items: [
        {
          productId: 'p4',
          productName: 'Sterling Silver Filigree Payal (Anklets)',
          productCode: 'JWL-S-3001',
          quantity: 2,
          grossWeight: 90.0,
          netWeight: 85.0,
          weight: 85.0,
          unitPrice: 11500,
          discount: 1000,
          total: 22000
        }
      ],
      subtotal: 22000,
      discountTotal: 1000,
      gstRate: 3,
      gstAmount: 660,
      grandTotal: 22660,
      paymentMode: 'Cash',
      date: JewelleryService.dateDaysAgo(0, '11:15'),
      status: 'Completed'
    },
    {
      id: 's3',
      invoiceNo: 'INV-2026-005',
      customerName: 'Sunita Rao',
      customerPhone: '+91 99887 76655',
      billType: 'GST',
      items: [
        {
          productId: 'p3',
          productName: 'Traditional Antique Jhumka Earrings',
          productCode: 'JWL-G-1002',
          quantity: 1,
          grossWeight: 22.5,
          netWeight: 21.0,
          weight: 21.0,
          unitPrice: 158000,
          discount: 3000,
          total: 155000
        }
      ],
      subtotal: 158000,
      discountTotal: 3000,
      gstRate: 3,
      gstAmount: 4650,
      grandTotal: 159650,
      paymentMode: 'Card',
      date: JewelleryService.dateDaysAgo(1, '17:40'),
      status: 'Completed'
    },
    {
      id: 's4',
      invoiceNo: 'INV-2026-004',
      customerName: 'Kavita Iyer',
      customerPhone: '+91 98401 11223',
      billType: 'GST',
      items: [
        {
          productId: 'p6',
          productName: 'Zircon Designer Party Bracelet',
          productCode: 'JWL-A-4001',
          quantity: 3,
          grossWeight: 95.0,
          netWeight: 90.0,
          weight: 90.0,
          unitPrice: 3800,
          discount: 400,
          total: 11000
        }
      ],
      subtotal: 11400,
      discountTotal: 400,
      gstRate: 3,
      gstAmount: 330,
      grandTotal: 11330,
      paymentMode: 'UPI',
      date: JewelleryService.dateDaysAgo(2, '13:10'),
      status: 'Completed'
    },
    {
      id: 's5',
      invoiceNo: 'INV-2026-003',
      customerName: 'Arjun Nair',
      customerPhone: '+91 97310 55442',
      billType: 'GST',
      items: [
        {
          productId: 'p1',
          productName: 'Royal Bridal Gold Necklace Set',
          productCode: 'JWL-G-1001',
          quantity: 1,
          grossWeight: 56.0,
          netWeight: 52.0,
          weight: 52.0,
          unitPrice: 395000,
          discount: 10000,
          total: 385000
        }
      ],
      subtotal: 395000,
      discountTotal: 10000,
      gstRate: 3,
      gstAmount: 11550,
      grandTotal: 396550,
      paymentMode: 'Bank Transfer',
      date: JewelleryService.dateDaysAgo(3, '16:05'),
      status: 'Completed'
    },
    {
      id: 's6',
      invoiceNo: 'INV-2026-002',
      customerName: 'Meera Kapoor',
      customerPhone: '+91 98200 77889',
      billType: 'GST',
      items: [
        {
          productId: 'p2',
          productName: 'Solitaire Diamond Engagement Ring',
          productCode: 'JWL-D-2001',
          quantity: 1,
          grossWeight: 4.8,
          netWeight: 4.2,
          weight: 4.2,
          unitPrice: 135000,
          discount: 0,
          total: 135000
        }
      ],
      subtotal: 135000,
      discountTotal: 0,
      gstRate: 3,
      gstAmount: 4050,
      grandTotal: 139050,
      paymentMode: 'Card',
      date: JewelleryService.dateDaysAgo(4, '12:45'),
      status: 'Completed'
    },
    {
      id: 's7',
      invoiceNo: 'INV-2026-001',
      customerName: 'Deepak Malhotra',
      customerPhone: '+91 98112 33445',
      billType: 'Estimate',
      items: [
        {
          productId: 'p3',
          productName: 'Traditional Antique Jhumka Earrings',
          productCode: 'JWL-G-1002',
          quantity: 1,
          grossWeight: 22.5,
          netWeight: 21.0,
          weight: 21.0,
          unitPrice: 158000,
          discount: 8000,
          total: 150000
        }
      ],
      subtotal: 158000,
      discountTotal: 8000,
      gstRate: 0,
      gstAmount: 0,
      grandTotal: 150000,
      paymentMode: 'UPI',
      date: JewelleryService.dateDaysAgo(6, '15:20'),
      status: 'Completed'
    },
    {
      id: 's8',
      invoiceNo: 'INV-2026-008',
      customerName: 'Demo Customer - December 03',
      customerPhone: '+91 90000 00008',
      billType: 'GST',
      items: [
        {
          productId: 'p1',
          productName: 'Royal Bridal Gold Necklace Set',
          productCode: 'JWL-G-1001',
          quantity: 1,
          grossWeight: 18.5,
          netWeight: 17.2,
          weight: 17.2,
          unitPrice: 92000,
          discount: 0,
          total: 92000
        }
      ],
      subtotal: 92000,
      discountTotal: 0,
      gstRate: 3,
      gstAmount: 2760,
      grandTotal: 94760,
      paymentMode: 'UPI',
      date: '2026-12-03 12:20',
      status: 'Completed'
    },
    {
      id: 's9',
      invoiceNo: 'INV-2026-009',
      customerName: 'Demo Customer - December 11',
      customerPhone: '+91 90000 00009',
      billType: 'GST',
      items: [
        {
          productId: 'p3',
          productName: 'Traditional Antique Jhumka Earrings',
          productCode: 'JWL-G-1002',
          quantity: 1,
          grossWeight: 12.4,
          netWeight: 11.8,
          weight: 11.8,
          unitPrice: 48500,
          discount: 0,
          total: 48500
        },
        {
          productId: 'p4',
          productName: 'Sterling Silver Filigree Payal (Anklets)',
          productCode: 'JWL-S-3001',
          quantity: 1,
          grossWeight: 65,
          netWeight: 60,
          weight: 60,
          unitPrice: 13500,
          discount: 0,
          total: 13500
        }
      ],
      subtotal: 62000,
      discountTotal: 0,
      gstRate: 3,
      gstAmount: 1860,
      grandTotal: 63860,
      paymentMode: 'Card',
      date: '2026-12-11 16:45',
      status: 'Completed'
    },
    {
      id: 's10',
      invoiceNo: 'INV-2026-010',
      customerName: 'Demo Customer - December 15',
      customerPhone: '+91 90000 00010',
      billType: 'Estimate',
      items: [
        {
          productId: 'p6',
          productName: 'Zircon Designer Party Bracelet',
          productCode: 'JWL-A-4001',
          quantity: 2,
          grossWeight: 24,
          netWeight: 22,
          weight: 22,
          unitPrice: 7600,
          discount: 0,
          total: 15200
        }
      ],
      subtotal: 15200,
      discountTotal: 0,
      gstRate: 0,
      gstAmount: 0,
      grandTotal: 15200,
      paymentMode: 'Cash',
      date: '2026-12-15 10:35',
      status: 'Completed'
    }
  ]);

  private purchasesSignal = signal<Purchase[]>([
    {
      id: 'pur-1',
      purchaseNo: 'PUR-2026-001',
      supplierId: 'sup-1',
      supplierName: 'Swarnagiri Bullion & Refiners',
      items: [
        {
          productId: 'p1',
          productName: 'Royal Bridal Gold Necklace Set',
          category: 'Gold',
          weight: 52.0,
          ratePerGram: 6150,
          total: 320000
        }
      ],
      totalAmount: 320000,
      date: '2026-02-01',
      status: 'Received'
    }
  ]);

  private customersSignal = signal<Customer[]>([
    {
      id: 'c1',
      name: 'Priya Sharma',
      phone: '+91 98765 43210',
      email: 'priya.sharma@gmail.com',
      address: '42, MG Road, Jubilee Hills, Hyderabad',
      totalPurchases: 133900,
      loyaltyPoints: 1330,
      lastVisit: '2026-02-15'
    },
    {
      id: 'c2',
      name: 'Rajesh Verma',
      phone: '+91 91234 56789',
      email: 'rajesh.v@yahoo.com',
      address: '15-A, Park Street, Kolkata',
      totalPurchases: 22660,
      loyaltyPoints: 226,
      lastVisit: '2026-02-15'
    },
    {
      id: 'c3',
      name: 'Sunita Rao',
      phone: '+91 99887 76655',
      email: 'sunita.rao@outlook.com',
      address: '78, Indiranagar, Bengaluru',
      totalPurchases: 450000,
      loyaltyPoints: 4500,
      lastVisit: '2026-02-10'
    }
  ]);

  private suppliersSignal = signal<Supplier[]>([
    {
      id: 'sup-1',
      name: 'Anand Kumar',
      companyName: 'Swarnagiri Bullion & Refiners',
      phone: '+91 98111 22333',
      email: 'anand@swarnagiribullion.com',
      metalSupplied: '22K & 18K Gold Bars',
      balanceDue: 50000
    },
    {
      id: 'sup-2',
      name: 'Vikram Mehta',
      companyName: 'Mehta Diamond Exporters',
      phone: '+91 98222 33444',
      email: 'vikram@mehtadiamonds.in',
      metalSupplied: 'Certified Cut Diamonds',
      balanceDue: 0
    },
    {
      id: 'sup-3',
      name: 'Suresh Jain',
      companyName: 'SilverCraft Solutions',
      phone: '+91 98333 44555',
      email: 'suresh@silvercraft.co.in',
      metalSupplied: '925 Sterling Silver Articles',
      balanceDue: 12000
    }
  ]);

  private expensesSignal = signal<Expense[]>([
    {
      id: 'exp-1',
      title: 'Showroom Monthly Rent',
      category: 'Rent',
      amount: 75000,
      date: '2026-02-01',
      notes: 'February 2026 rent paid to landlord',
      paidBy: 'Bank Transfer'
    },
    {
      id: 'exp-2',
      title: 'BIS Hallmarking Testing Fees',
      category: 'Hallmarking & Testing',
      amount: 4500,
      date: '2026-02-05',
      notes: 'For 15 gold articles batch testing',
      paidBy: 'UPI'
    }
  ]);

  private girwaSignal = signal<GirwaRecord[]>([
    {
      id: 'grv-1',
      girwaNo: 'GRV-2026-001',
      customerName: 'Rameshwar Lal Soni',
      customerPhone: '+91 98290 11223',
      customerAddress: 'Station Road, Sarafa Bazaar, Jaipur',
      customerAadhaar: 'XXXX-XXXX-4589',
      items: [
        {
          itemName: 'Gold Kanthi Haar (Necklace)',
          metalType: '22K Gold',
          purity: '916 Hallmark (22K)',
          grossWeight: 26.5,
          netWeight: 25.0,
          itemDescription: 'Traditional 22K handmade Gold Kanthi necklace with floral pendant',
          valuationAmount: 173750
        }
      ],
      totalGrossWeight: 26.5,
      totalNetWeight: 25.0,
      totalValuation: 173750,
      loanAmount: 120000,
      interestRateMonthly: 1.5,
      startDate: JewelleryService.dateDaysAgo(60, '10:00').split(' ')[0],
      dueDate: JewelleryService.dateDaysAgo(-120, '10:00').split(' ')[0],
      status: 'Active',
      storageLockerNo: 'Vault-B, Box #14',
      interestPayments: [
        {
          id: 'pay-1',
          date: JewelleryService.dateDaysAgo(30, '12:00').split(' ')[0],
          amount: 1800,
          monthsCovered: 1,
          paymentMode: 'Cash',
          receiptNo: 'REC-GRV-001',
          notes: 'Month 1 interest received in cash'
        }
      ],
      notes: 'Customer known for 10 years. Ornament safely sealed in Velvet Pouch #14.'
    },
    {
      id: 'grv-2',
      girwaNo: 'GRV-2026-002',
      customerName: 'Shanti Devi Sharma',
      customerPhone: '+91 94140 88776',
      customerAddress: 'Mahaveer Nagar, Kota',
      customerAadhaar: 'XXXX-XXXX-8921',
      items: [
        {
          itemName: 'Gents Gold Kada (Heavy)',
          metalType: '22K Gold',
          purity: '916 Hallmark',
          grossWeight: 42.0,
          netWeight: 42.0,
          itemDescription: 'Solid 22K Gold Punjabi Kada, hallmark stamped inside',
          valuationAmount: 291900
        }
      ],
      totalGrossWeight: 42.0,
      totalNetWeight: 42.0,
      totalValuation: 291900,
      loanAmount: 200000,
      interestRateMonthly: 1.75,
      startDate: JewelleryService.dateDaysAgo(90, '11:30').split(' ')[0],
      dueDate: JewelleryService.dateDaysAgo(-90, '11:30').split(' ')[0],
      status: 'Active',
      storageLockerNo: 'Vault-A, Box #03',
      interestPayments: [],
      notes: 'Safe keeping in Main Locker #03. Customer promised interest before Diwali.'
    },
    {
      id: 'grv-3',
      girwaNo: 'GRV-2026-003',
      customerName: 'Vikas Kumar Meena',
      customerPhone: '+91 97850 44332',
      customerAddress: 'Subhash Chowk, Dausa',
      customerAadhaar: 'XXXX-XXXX-3341',
      items: [
        {
          itemName: 'Silver Pajeb & Kadi (Pair)',
          metalType: '925 Silver',
          purity: 'Silver 925',
          grossWeight: 350.0,
          netWeight: 340.0,
          itemDescription: 'Heavy Rajwadi Silver Pajeb & Solid Leg Kadi',
          valuationAmount: 31110
        }
      ],
      totalGrossWeight: 350.0,
      totalNetWeight: 340.0,
      totalValuation: 31110,
      loanAmount: 22000,
      interestRateMonthly: 2.0,
      startDate: JewelleryService.dateDaysAgo(45, '15:00').split(' ')[0],
      dueDate: JewelleryService.dateDaysAgo(-45, '15:00').split(' ')[0],
      status: 'Active',
      storageLockerNo: 'Silver Vault, Box #08',
      interestPayments: [],
      notes: 'Silver ornament cleaned and sealed.'
    },
    {
      id: 'grv-4',
      girwaNo: 'GRV-2026-004',
      customerName: 'Sunita Agrawal',
      customerPhone: '+91 98280 66554',
      customerAddress: 'Adarsh Nagar, Jaipur',
      customerAadhaar: 'XXXX-XXXX-6712',
      items: [
        {
          itemName: 'Gold Chain & Pendant',
          metalType: '22K Gold',
          purity: '916 Hallmark',
          grossWeight: 18.0,
          netWeight: 17.5,
          itemDescription: '22K rope chain with Ganesh pendant',
          valuationAmount: 121625
        }
      ],
      totalGrossWeight: 18.0,
      totalNetWeight: 17.5,
      totalValuation: 121625,
      loanAmount: 80000,
      interestRateMonthly: 1.5,
      startDate: JewelleryService.dateDaysAgo(120, '14:00').split(' ')[0],
      dueDate: JewelleryService.dateDaysAgo(30, '14:00').split(' ')[0],
      closedDate: JewelleryService.dateDaysAgo(5, '16:00').split(' ')[0],
      status: 'Released',
      storageLockerNo: 'Vault-B, Box #21',
      interestPayments: [
        {
          id: 'pay-2',
          date: JewelleryService.dateDaysAgo(60, '12:00').split(' ')[0],
          amount: 2400,
          monthsCovered: 2,
          paymentMode: 'UPI',
          receiptNo: 'REC-GRV-002',
          notes: 'Months 1-2 interest received'
        },
        {
          id: 'pay-3',
          date: JewelleryService.dateDaysAgo(5, '16:00').split(' ')[0],
          amount: 2400,
          monthsCovered: 2,
          paymentMode: 'Cash',
          receiptNo: 'REC-GRV-003',
          notes: 'Full settlement with principal ₹80,000 + remaining interest ₹2400'
        }
      ],
      notes: 'Account closed. Jewellery safely returned to customer in good condition.'
    }
  ]);

  private settingsSignal = signal<ShopSettings>({
    shopName: 'Purnima Jewellers',
    tagline: 'Certified Gold & Silver Jewellery',
    ownerName: 'Purnima Jeweller',
    phone: '9735959452, 7000453165',
    email: 'contact@purnimajewellers.com',
    address: 'Sarafa Bazar, Agar Malwa, Madhya Pradesh',
    gstin: '23BDNPS6412B1ZR',
    currency: '₹',
    goldRate24k: 75800,
    goldRate22k: 69500,
    silverRate: 915,
    gstPercentage: 3,
    defaultLowStockThreshold: 3,
    theme: 'blue-white'
  });

  private toastSignal = signal<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  private itemCategoriesSignal = signal<ItemCategory[]>(createDefaultItemCategories());
  private readonly isLoadingRatesSignal = signal<boolean>(false);
  private readonly ratesLiveSourceSignal = signal<boolean>(false);
  private readonly ratesUpdatedAtSignal = signal<string | null>(null);

  // Computed Properties
  readonly products = this.productsSignal.asReadonly();
  readonly sales = this.salesSignal.asReadonly();
  readonly purchases = this.purchasesSignal.asReadonly();
  readonly customers = this.customersSignal.asReadonly();
  readonly suppliers = this.suppliersSignal.asReadonly();
  readonly expenses = this.expensesSignal.asReadonly();
  readonly girwa = this.girwaSignal.asReadonly();
  readonly itemCategories = this.itemCategoriesSignal.asReadonly();
  readonly settings = this.settingsSignal.asReadonly();
  readonly toast = this.toastSignal.asReadonly();
  readonly isLoadingRates = this.isLoadingRatesSignal.asReadonly();
  readonly ratesLiveSource = this.ratesLiveSourceSignal.asReadonly();
  readonly ratesUpdatedAt = this.ratesUpdatedAtSignal.asReadonly();
  readonly currentTheme = computed(() => this.settingsSignal().theme);

  // Girwa / Pawn Ledger Computed Statistics
  readonly activeGirwa = computed(() =>
    this.girwaSignal().filter(g => g.status === 'Active')
  );

  readonly totalActiveGirwaCount = computed(() =>
    this.activeGirwa().length
  );

  readonly totalActiveGirwaLoan = computed(() =>
    this.activeGirwa().reduce((sum, g) => sum + g.loanAmount, 0)
  );

  readonly totalActiveGirwaGoldWeight = computed(() =>
    this.activeGirwa().reduce((sum, g) => {
      const goldItems = g.items.filter(item => item.metalType.includes('Gold'));
      return sum + goldItems.reduce((iSum, item) => iSum + item.netWeight, 0);
    }, 0)
  );

  readonly totalActiveGirwaSilverWeight = computed(() =>
    this.activeGirwa().reduce((sum, g) => {
      const silverItems = g.items.filter(item => item.metalType.includes('Silver'));
      return sum + silverItems.reduce((iSum, item) => iSum + item.netWeight, 0);
    }, 0)
  );

  readonly totalGirwaMonthlyInterest = computed(() =>
    this.activeGirwa().reduce((sum, g) => sum + Math.round((g.loanAmount * g.interestRateMonthly) / 100), 0)
  );

  // Global & Synchronized Section Search Queries
  readonly globalSearchQuery = signal<string>('');
  readonly inventorySearchQuery = signal<string>('');
  readonly customersSearchQuery = signal<string>('');
  readonly salesSearchQuery = signal<string>('');

  setGlobalSearchQuery(query: string) {
    this.globalSearchQuery.set(query);
    this.inventorySearchQuery.set(query);
    this.customersSearchQuery.set(query);
    this.salesSearchQuery.set(query);
  }

  clearGlobalSearch() {
    this.setGlobalSearchQuery('');
  }

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem('swarnamudra_theme');
      if (
        savedTheme === 'light' ||
        savedTheme === 'dark' ||
        savedTheme === 'gold-luxury' ||
        savedTheme === 'blue-white'
      ) {
        this.settingsSignal.update(current => ({ ...current, theme: savedTheme }));
      }

      const savedCategories = this.loadItemCategories();
      if (savedCategories) {
        this.itemCategoriesSignal.set(savedCategories);
      }

      effect(() => {
        const theme = this.settingsSignal().theme;
        this.applyThemeToDom(theme);
      });

      effect(() => {
        const categories = this.itemCategoriesSignal();
        this.saveItemCategories(categories);
      });

      void this.refreshLiveRates(false);
      window.setInterval(() => {
        void this.refreshLiveRates(false);
      }, 60_000);
    }
  }

  private applyThemeToDom(theme: AppTheme) {
    if (!isPlatformBrowser(this.platformId)) return;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('swarnamudra_theme', theme);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const color =
        theme === 'gold-luxury'
          ? '#000000'
          : theme === 'dark'
            ? '#09090b'
            : theme === 'blue-white'
                ? '#242220'
                : '#FFFFFF';
      themeMeta.setAttribute('content', color);
    }
  }

  setTheme(theme: AppTheme) {
    this.settingsSignal.update(current => ({ ...current, theme }));
    const label =
      theme === 'gold-luxury'
        ? 'Gold / Luxury High-Contrast'
        : theme === 'dark'
          ? 'Obsidian Dark'
          : theme === 'blue-white'
            ? 'Pure White Heritage'
            : 'Light Classic';
    this.showToast(`Theme switched to ${label}.`);
  }

  async refreshLiveRates(showFeedback = false): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || this.isLoadingRatesSignal()) {
      return;
    }

    this.isLoadingRatesSignal.set(true);
    try {
      const response = await fetch('/api/rates', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as LiveRatesResponse;
      if (
        Number.isFinite(data.goldRate24k) &&
        Number.isFinite(data.goldRate22k) &&
        Number.isFinite(data.silverRate)
      ) {
        this.settingsSignal.update(current => ({
          ...current,
          goldRate24k: data.goldRate24k * 10,
          goldRate22k: data.goldRate22k * 10,
          silverRate: data.silverRate * 10
        }));
        this.ratesLiveSourceSignal.set(true);
        this.ratesUpdatedAtSignal.set(data.updatedAt || new Date().toISOString());
        if (showFeedback) {
          this.showToast(`Live rates updated: 24K ₹${data.goldRate24k * 10}/10g • 22K ₹${data.goldRate22k * 10}/10g`);
        }
      }
    } catch {
      if (showFeedback) {
        this.showToast('Unable to reach live bullion feed right now.', 'error');
      }
    } finally {
      this.isLoadingRatesSignal.set(false);
    }
  }

  readonly totalProductsCount = computed(() => this.productsSignal().reduce((acc, p) => acc + p.quantity, 0));
  
  readonly totalGoldStockWeight = computed(() => {
    return this.productsSignal()
      .filter(p => p.category === 'Gold')
      .reduce((acc, p) => acc + (p.netWeight * p.quantity), 0);
  });

  readonly totalSilverStockWeight = computed(() => {
    return this.productsSignal()
      .filter(p => p.category === 'Silver')
      .reduce((acc, p) => acc + (p.netWeight * p.quantity), 0);
  });

  readonly todaysSalesTotal = computed(() => {
    return this.salesSignal().reduce((acc, s) => acc + s.grandTotal, 0);
  });

  readonly todaysPurchasesTotal = computed(() => {
    return this.purchasesSignal().reduce((acc, p) => acc + p.totalAmount, 0);
  });

  readonly estimatedProfit = computed(() => {
    const totalSalesRev = this.salesSignal().reduce((acc, s) => acc + s.subtotal, 0);
    // Estimated purchase cost of sold items (approx 80% of selling subtotal or calculated)
    const estimatedCost = totalSalesRev * 0.82;
    return Math.round(totalSalesRev - estimatedCost);
  });

  readonly lowStockProducts = computed(() =>
    this.productsSignal().filter(p => this.isLowStock(p))
  );

  getMinThreshold(product: Product): number {
    const raw = product.minStockThreshold ?? this.settingsSignal().defaultLowStockThreshold;
    return Math.max(0, Math.floor(Number(raw) || 0));
  }

  isLowStock(product: Product): boolean {
    const limit = this.getMinThreshold(product);
    return product.quantity < limit;
  }

  updateDefaultLowStockThreshold(threshold: number) {
    const safeLimit = Math.max(0, Math.floor(Number(threshold) || 0));
    this.settingsSignal.update(current => ({
      ...current,
      defaultLowStockThreshold: safeLimit
    }));
    this.showToast(`Default minimum stock limit set to ${safeLimit} pcs.`);
  }

  // Actions
  showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    this.toastSignal.set({ message, type });
    setTimeout(() => {
      if (this.toastSignal()?.message === message) {
        this.toastSignal.set(null);
      }
    }, 3500);
  }

  // Product CRUD
  addProduct(product: Omit<Product, 'id' | 'createdAt'>) {
    const newProduct: Product = {
      ...product,
      id: 'p_' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0]
    };
    this.productsSignal.update(list => [newProduct, ...list]);
    this.showToast('Product added successfully to inventory!');
  }

  updateProduct(id: string, updated: Partial<Product>) {
    this.productsSignal.update(list => list.map(p => p.id === id ? { ...p, ...updated } : p));
    this.showToast('Product updated successfully!');
  }

  deleteProduct(id: string) {
    this.productsSignal.update(list => list.filter(p => p.id !== id));
    this.showToast('Product deleted from inventory.', 'info');
  }

  updateProductVideo(id: string, videoUrl: string | undefined, videoLabel?: string) {
    this.productsSignal.update(list =>
      list.map(p => (p.id === id ? { ...p, videoUrl, videoLabel } : p))
    );
    if (videoUrl) {
      this.showToast('Product showcase video saved!');
    } else {
      this.showToast('Product video removed.', 'info');
    }
  }

  bulkUpdateMakingCharges(
    ids: string[],
    mode: 'set' | 'increase' | 'decrease',
    value: number,
    unit: 'amount' | 'percent' = 'amount',
    adjustSellingPrice = true
  ) {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    const safeVal = Math.max(0, value);

    this.productsSignal.update(list =>
      list.map(p => {
        if (!idSet.has(p.id)) return p;

        let newCharges = p.makingCharges;
        if (mode === 'set') {
          newCharges = Math.round(safeVal);
        } else if (mode === 'increase') {
          const delta = unit === 'percent' ? (p.makingCharges * safeVal) / 100 : safeVal;
          newCharges = Math.round(p.makingCharges + delta);
        } else if (mode === 'decrease') {
          const delta = unit === 'percent' ? (p.makingCharges * safeVal) / 100 : safeVal;
          newCharges = Math.max(0, Math.round(p.makingCharges - delta));
        }

        const diff = newCharges - p.makingCharges;
        const newSellingPrice = adjustSellingPrice
          ? Math.max(0, p.sellingPrice + diff)
          : p.sellingPrice;

        return {
          ...p,
          makingCharges: newCharges,
          sellingPrice: newSellingPrice
        };
      })
    );

    this.showToast(`Updated making charges for ${ids.length} item${ids.length === 1 ? '' : 's'}!`);
  }

  bulkDeleteProducts(ids: string[]) {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    this.productsSignal.update(list => list.filter(p => !idSet.has(p.id)));
    this.showToast(`${ids.length} item${ids.length === 1 ? '' : 's'} deleted from inventory.`, 'info');
  }

  // Sale CRUD
  addSale(saleData: Omit<Sale, 'id' | 'invoiceNo' | 'date'>) {
    const invoiceNo = `INV-2026-${String(this.salesSignal().length + 1).padStart(3, '0')}`;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const newSale: Sale = {
      ...saleData,
      id: 's_' + Date.now(),
      invoiceNo,
      date: JewelleryService.dateDaysAgo(0, `${hh}:${min}`)
    };
    this.salesSignal.update(list => [newSale, ...list]);

    // Decrease product quantities
    for (const item of newSale.items) {
      this.productsSignal.update(prods => prods.map(p => {
        if (p.id === item.productId) {
          return { ...p, quantity: Math.max(0, p.quantity - item.quantity) };
        }
        return p;
      }));
    }

    this.showToast(`Sale created successfully! Invoice #${invoiceNo}`);
  }

  // Customer CRUD
  addCustomer(customer: Omit<Customer, 'id' | 'totalPurchases' | 'loyaltyPoints' | 'lastVisit'>) {
    const newCust: Customer = {
      ...customer,
      id: 'c_' + Date.now(),
      totalPurchases: 0,
      loyaltyPoints: 0,
      lastVisit: new Date().toISOString().split('T')[0]
    };
    this.customersSignal.update(list => [newCust, ...list]);
    this.showToast('Customer registered successfully!');
  }

  updateCustomer(id: string, updated: Partial<Customer>) {
    this.customersSignal.update(list => list.map(c => c.id === id ? { ...c, ...updated } : c));
    this.showToast('Customer details updated.');
  }

  deleteCustomer(id: string) {
    this.customersSignal.update(list => list.filter(c => c.id !== id));
    this.showToast('Customer removed.', 'info');
  }

  bulkDeleteCustomers(ids: string[]) {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    this.customersSignal.update(list => list.filter(c => !idSet.has(c.id)));
    this.showToast(`${ids.length} customer${ids.length === 1 ? '' : 's'} removed.`, 'info');
  }

  // Purchase CRUD
  addPurchase(purchase: Omit<Purchase, 'id' | 'purchaseNo' | 'date'>) {
    const purchaseNo = `PUR-2026-${String(this.purchasesSignal().length + 1).padStart(3, '0')}`;
    const newPur: Purchase = {
      ...purchase,
      id: 'pur_' + Date.now(),
      purchaseNo,
      date: new Date().toISOString().split('T')[0]
    };
    this.purchasesSignal.update(list => [newPur, ...list]);
    this.showToast(`Purchase recorded! #${purchaseNo}`);
  }

  // Supplier CRUD
  addSupplier(supplier: Omit<Supplier, 'id' | 'balanceDue'>) {
    const newSup: Supplier = {
      ...supplier,
      id: 'sup_' + Date.now(),
      balanceDue: 0
    };
    this.suppliersSignal.update(list => [newSup, ...list]);
    this.showToast('Supplier added successfully!');
  }

  updateSupplier(id: string, updated: Partial<Supplier>) {
    this.suppliersSignal.update(list => list.map(s => s.id === id ? { ...s, ...updated } : s));
    this.showToast('Supplier updated.');
  }

  // Expense CRUD
  addExpense(expense: Omit<Expense, 'id'>) {
    const newExp: Expense = {
      ...expense,
      id: 'exp_' + Date.now()
    };
    this.expensesSignal.update(list => [newExp, ...list]);
    this.showToast('Expense recorded successfully!');
  }

  updateSettings(newSettings: ShopSettings) {
    const activeTheme = newSettings.theme || this.settingsSignal().theme;
    this.settingsSignal.set({ ...newSettings, theme: activeTheme });
    this.showToast('Shop settings updated successfully!');
  }

  // Girwa / Pawn CRUD & Calculations
  calculateGirwaFinancials(record: GirwaRecord) {
    const start = new Date(record.startDate);
    const end = record.closedDate ? new Date(record.closedDate) : new Date();
    
    const diffTime = Math.max(0, end.getTime() - start.getTime());
    const elapsedDays = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    
    const elapsedMonths = Math.max(1, +(elapsedDays / 30).toFixed(1));
    const monthlyInterestAmount = Math.round((record.loanAmount * record.interestRateMonthly) / 100);
    const totalInterestAccrued = Math.round(monthlyInterestAmount * elapsedMonths);
    
    const totalInterestPaid = record.interestPayments.reduce((sum, p) => sum + p.amount, 0);
    const pendingInterest = Math.max(0, totalInterestAccrued - totalInterestPaid);
    const totalPayableToRelease = record.status === 'Released' ? 0 : Math.round(record.loanAmount + pendingInterest);

    return {
      elapsedDays,
      elapsedMonths,
      monthlyInterestAmount,
      totalInterestAccrued,
      totalInterestPaid,
      pendingInterest,
      totalPayableToRelease
    };
  }

  addGirwa(recordData: Omit<GirwaRecord, 'id' | 'girwaNo' | 'interestPayments'>): GirwaRecord {
    const girwaNo = `GRV-2026-${String(this.girwaSignal().length + 1).padStart(3, '0')}`;
    const newRecord: GirwaRecord = {
      ...recordData,
      id: 'grv_' + Date.now(),
      girwaNo,
      interestPayments: []
    };
    this.girwaSignal.update(list => [newRecord, ...list]);
    this.showToast(`Girwa record created! Parcha #${girwaNo}`);
    return newRecord;
  }

  updateGirwa(id: string, updated: Partial<GirwaRecord>) {
    this.girwaSignal.update(list => list.map(g => g.id === id ? { ...g, ...updated } : g));
    this.showToast('Girwa record updated.');
  }

  releaseGirwa(id: string, settlementNotes?: string) {
    const today = new Date().toISOString().split('T')[0];
    this.girwaSignal.update(list => list.map(g => {
      if (g.id === id) {
        return {
          ...g,
          status: 'Released',
          closedDate: today,
          notes: settlementNotes ? `${g.notes ? g.notes + ' • ' : ''}${settlementNotes}` : g.notes
        };
      }
      return g;
    }));
    this.showToast('Girwa settled & released! Jewellery returned to customer.');
  }

  addGirwaInterestPayment(id: string, payment: Omit<GirwaInterestPayment, 'id' | 'receiptNo'>) {
    const receiptNo = `REC-GRV-${String(Date.now()).slice(-4)}`;
    const newPay: GirwaInterestPayment = {
      ...payment,
      id: 'pay_' + Date.now(),
      receiptNo
    };
    this.girwaSignal.update(list => list.map(g => {
      if (g.id === id) {
        return {
          ...g,
          interestPayments: [...g.interestPayments, newPay]
        };
      }
      return g;
    }));
    this.showToast(`Interest payment recorded! Receipt #${receiptNo}`);
  }

  deleteGirwa(id: string) {
    this.girwaSignal.update(list => list.filter(g => g.id !== id));
    this.showToast('Girwa record deleted.', 'info');
  }

  deleteGirwas(ids: string[]) {
    const idSet = new Set(ids);
    const count = this.girwaSignal().filter(record => idSet.has(record.id)).length;
    if (count === 0) return;
    this.girwaSignal.update(list => list.filter(record => !idSet.has(record.id)));
    this.showToast(`Deleted ${count} selected Girwa record(s).`, 'info');
  }

  // Item Category CRUD
  private loadItemCategories(): ItemCategory[] | null {
    try {
      const raw = localStorage.getItem(ITEM_CATEGORIES_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return parsed.filter(
        (item): item is ItemCategory =>
          typeof item?.id === 'string' &&
          typeof item?.name === 'string' &&
          (item?.metal === 'Gold' || item?.metal === 'Silver') &&
          typeof item?.selected === 'boolean'
      );
    } catch {
      return null;
    }
  }

  private saveItemCategories(categories: ItemCategory[]) {
    try {
      localStorage.setItem(ITEM_CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch {
      // Ignore storage quota errors
    }
  }

  addItemCategory(data: { name: string; metal: ItemCategoryMetal; notes?: string; selected?: boolean }): ItemCategory {
    const today = new Date().toISOString().split('T')[0];
    const cleanName = data.name.trim();
    const newItem: ItemCategory = {
      id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      metal: data.metal,
      selected: data.selected ?? false,
      notes: data.notes?.trim() || undefined,
      createdAt: today,
      updatedAt: today
    };
    this.itemCategoriesSignal.update(list => [newItem, ...list]);
    this.showToast(`Added "${cleanName}" to ${data.metal} list.`);
    return newItem;
  }

  updateItemCategory(
    id: string,
    updated: Partial<Pick<ItemCategory, 'name' | 'metal' | 'notes' | 'selected'>>
  ) {
    const today = new Date().toISOString().split('T')[0];
    this.itemCategoriesSignal.update(list =>
      list.map(item => {
        if (item.id !== id) return item;
        return {
          ...item,
          ...updated,
          name: updated.name !== undefined ? updated.name.trim() : item.name,
          notes: updated.notes !== undefined ? (updated.notes.trim() || undefined) : item.notes,
          updatedAt: today
        };
      })
    );
    this.showToast('Item category updated.');
  }

  toggleItemCategorySelected(id: string) {
    const today = new Date().toISOString().split('T')[0];
    this.itemCategoriesSignal.update(list =>
      list.map(item =>
        item.id === id ? { ...item, selected: !item.selected, updatedAt: today } : item
      )
    );
  }

  setItemCategoriesSelected(ids: string[], selected: boolean) {
    const idSet = new Set(ids);
    const today = new Date().toISOString().split('T')[0];
    this.itemCategoriesSignal.update(list =>
      list.map(item =>
        idSet.has(item.id) ? { ...item, selected, updatedAt: today } : item
      )
    );
  }

  moveItemCategoriesToMetal(ids: string[], metal: ItemCategoryMetal) {
    const idSet = new Set(ids);
    const today = new Date().toISOString().split('T')[0];
    let count = 0;
    this.itemCategoriesSignal.update(list =>
      list.map(item => {
        if (!idSet.has(item.id) || item.metal === metal) return item;
        count++;
        return { ...item, metal, updatedAt: today };
      })
    );
    if (count > 0) {
      this.showToast(`Moved ${count} item(s) to ${metal} list.`);
    }
  }

  deleteItemCategory(id: string) {
    const target = this.itemCategoriesSignal().find(item => item.id === id);
    this.itemCategoriesSignal.update(list => list.filter(item => item.id !== id));
    this.showToast(target ? `Deleted "${target.name}".` : 'Item category deleted.', 'info');
  }

  deleteItemCategories(ids: string[]) {
    const idSet = new Set(ids);
    const count = this.itemCategoriesSignal().filter(item => idSet.has(item.id)).length;
    if (count === 0) return;
    this.itemCategoriesSignal.update(list => list.filter(item => !idSet.has(item.id)));
    this.showToast(`Deleted ${count} selected item(s).`, 'info');
  }

  resetItemCategories() {
    this.itemCategoriesSignal.set(createDefaultItemCategories());
    this.showToast('Item categories restored to default Gold & Silver list.');
  }
}
