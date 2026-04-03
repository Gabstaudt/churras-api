export type UserRole = 'employee' | 'admin';
export type UserStatus = 'active' | 'inactive';
export type ProductStatus = 'approved' | 'pending' | 'rejected';

export interface UserPermissions {
  stock: boolean;
  audit: boolean;
  hr: boolean;
  cashRegister: boolean;
  licenses: boolean;
  documents: boolean;
  notes: boolean;
  calendar: boolean;
  phonebook: boolean;
  approveProducts: boolean;
  exportData: boolean;
  manageUsers: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  permissions: UserPermissions;
  isSystem?: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  code: string;
  password: string;
  role: UserRole;
  profileId?: string;
  position: string;
  status: UserStatus;
  baseSalary: number;
  createdBy?: string;
  createdAt: string;
  permissions: UserPermissions;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  price: number;
  status: ProductStatus;
  createdBy: string;
  createdAt: string;
  history: { action: string; by: string; at: string }[];
}

export interface StockItem {
  productId: string;
  productCode: string;
  productName: string;
  quantity: number;
}

export interface StockMovement {
  id: string;
  type: 'entry' | 'exit';
  productCode: string;
  productName: string;
  quantity: number;
  actorName: string;
  actorCode?: string;
  source: 'employee' | 'admin' | 'system';
  timestamp: string;
}

export interface StockExit {
  id: string;
  barcode: string;
  productCode: string;
  productName: string;
  productPrice: number;
  movementId: string;
  actorName: string;
  actorCode?: string;
  status: 'pending' | 'paid';
  createdAt: string;
  paidAt?: string;
  paidBy?: string;
}

export interface RhDocument {
  id: string;
  title: string;
  category: string;
  description: string;
  referenceUrl?: string;
  fileName?: string;
  fileType?: string;
  fileBase64?: string;
  fileSize?: number;
  createdAt: string;
}

export interface RhNote {
  id: string;
  content: string;
  createdAt: string;
  createdBy?: string;
}

export interface RhPayrollMonth {
  id: string;
  monthKey: string;
  baseSalary: number;
  voucherQuantity: number;
  voucherAmount: number;
  paidCash: number;
  paidBank: number;
  bonuses: number;
  discounts: number;
  notes: string;
  updatedAt: string;
}
