import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  Product,
  ProductStatus,
  RhDocument,
  RhNote,
  RhPayrollMonth,
  StockItem,
  StockExit,
  StockMovement,
  User,
  UserPermissions,
  UserProfile,
} from './domain.types';

const DEFAULT_EMPLOYEE_PERMISSIONS: UserPermissions = {
  stock: false,
  audit: false,
  hr: false,
  cashRegister: false,
  licenses: false,
  documents: false,
  notes: false,
  calendar: false,
  phonebook: false,
  approveProducts: false,
  exportData: false,
  manageUsers: false,
};

const DEFAULT_ADMIN_PERMISSIONS: UserPermissions = {
  stock: true,
  audit: true,
  hr: true,
  cashRegister: true,
  licenses: true,
  documents: true,
  notes: true,
  calendar: true,
  phonebook: true,
  approveProducts: true,
  exportData: true,
  manageUsers: true,
};

@Injectable()
export class StoreService {
  private readonly users: User[] = [];
  private readonly profiles: UserProfile[] = [];
  private readonly products: Product[] = [];
  private readonly stock: StockItem[] = [];
  private readonly stockHistory: StockMovement[] = [];
  private readonly stockExits: StockExit[] = [];
  private readonly rhDocumentsByUser = new Map<string, RhDocument[]>();
  private readonly rhNotesByUser = new Map<string, RhNote[]>();
  private readonly rhPayrollByUser = new Map<string, RhPayrollMonth[]>();

  constructor() {
    this.initDefaults();
  }

  private uid() {
    return crypto.randomUUID();
  }

  private now() {
    return new Date().toISOString();
  }

  private normalizeText(value: string) {
    return (value || '').trim().toUpperCase();
  }

  private generateExitBarcode() {
    const stamp = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `CHX-${stamp}-${rand}`;
  }

  private ensureUser(userId: string) {
    const user = this.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundException('user not found');
    return user;
  }

  private initDefaults() {
    const adminProfile: UserProfile = {
      id: this.uid(),
      name: 'Administrador',
      role: 'admin',
      permissions: { ...DEFAULT_ADMIN_PERMISSIONS },
      isSystem: true,
      createdAt: this.now(),
    };
    const employeeProfile: UserProfile = {
      id: this.uid(),
      name: 'Funcionario',
      role: 'employee',
      permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
      isSystem: true,
      createdAt: this.now(),
    };
    this.profiles.push(adminProfile, employeeProfile);

    this.users.push(
      {
        id: this.uid(),
        name: 'Administrador',
        code: 'admin',
        password: 'admin123',
        role: 'admin',
        profileId: adminProfile.id,
        position: 'Gerente',
        status: 'active',
        baseSalary: 5000,
        createdAt: this.now(),
        permissions: { ...adminProfile.permissions },
      },
      {
        id: this.uid(),
        name: 'Funcionario Exemplo',
        code: 'funcionario',
        password: 'func123',
        role: 'employee',
        profileId: employeeProfile.id,
        position: 'Atendente',
        status: 'active',
        baseSalary: 1800,
        createdAt: this.now(),
        permissions: { ...employeeProfile.permissions },
      },
    );
  }

  listUsers() {
    return this.users;
  }

  createUser(payload: Partial<User>) {
    if (!payload.name || !payload.code || !payload.password || !payload.profileId) {
      throw new BadRequestException('name, code, password and profileId are required');
    }
    if (this.users.some((u) => u.code === payload.code)) {
      throw new BadRequestException('user code already exists');
    }
    const profile = this.profiles.find((p) => p.id === payload.profileId);
    if (!profile) throw new BadRequestException('profile not found');

    const user: User = {
      id: this.uid(),
      name: payload.name,
      code: payload.code,
      password: payload.password,
      role: profile.role,
      profileId: profile.id,
      position: payload.position || '',
      status: payload.status || 'active',
      baseSalary: payload.baseSalary ?? 0,
      createdBy: payload.createdBy,
      createdAt: this.now(),
      permissions: { ...profile.permissions },
    };
    this.users.push(user);
    return user;
  }

  updateUserStatus(userId: string, status: 'active' | 'inactive') {
    const user = this.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundException('user not found');
    user.status = status;
    return user;
  }

  applyProfileToUser(userId: string, profileId: string) {
    const user = this.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundException('user not found');
    const profile = this.profiles.find((p) => p.id === profileId);
    if (!profile) throw new NotFoundException('profile not found');
    user.profileId = profile.id;
    user.role = profile.role;
    user.permissions = { ...profile.permissions };
    return user;
  }

  listProfiles() {
    return this.profiles;
  }

  createProfile(payload: Partial<UserProfile>) {
    if (!payload.name || !payload.role || !payload.permissions) {
      throw new BadRequestException('name, role and permissions are required');
    }
    const profile: UserProfile = {
      id: this.uid(),
      name: payload.name,
      role: payload.role,
      permissions: payload.permissions,
      createdAt: this.now(),
    };
    this.profiles.push(profile);
    return profile;
  }

  updateProfile(profileId: string, payload: Partial<UserProfile>) {
    const profile = this.profiles.find((p) => p.id === profileId);
    if (!profile) throw new NotFoundException('profile not found');
    if (payload.name) profile.name = payload.name;
    if (payload.role) profile.role = payload.role;
    if (payload.permissions) profile.permissions = payload.permissions;
    return profile;
  }

  deleteProfile(profileId: string) {
    const profile = this.profiles.find((p) => p.id === profileId);
    if (!profile) throw new NotFoundException('profile not found');
    if (profile.isSystem) throw new BadRequestException('system profile cannot be removed');
    if (this.users.some((u) => u.profileId === profileId)) {
      throw new BadRequestException('profile is in use');
    }
    const idx = this.profiles.findIndex((p) => p.id === profileId);
    this.profiles.splice(idx, 1);
    return { success: true };
  }

  listProducts() {
    return this.products;
  }

  listApprovedProducts() {
    return this.products.filter((p) => p.status === 'approved');
  }

  createProduct(payload: Partial<Product>) {
    if (!payload.code || !payload.name || !payload.category || !payload.description || payload.price == null) {
      throw new BadRequestException('code, name, category, description and price are required');
    }
    if (this.products.some((p) => p.code === payload.code)) {
      throw new BadRequestException('product code already exists');
    }
    const product: Product = {
      id: this.uid(),
      code: this.normalizeText(payload.code),
      name: payload.name,
      category: payload.category,
      description: payload.description,
      price: Number(payload.price),
      status: payload.status || 'approved',
      createdBy: payload.createdBy || 'admin',
      createdAt: this.now(),
      history: payload.history || [{ action: 'Criado', by: payload.createdBy || 'admin', at: this.now() }],
    };
    this.products.push(product);
    return product;
  }

  updateProduct(productId: string, payload: Partial<Product>) {
    const product = this.products.find((p) => p.id === productId);
    if (!product) throw new NotFoundException('product not found');
    if (payload.code && payload.code !== product.code && this.products.some((p) => p.code === payload.code)) {
      throw new BadRequestException('product code already exists');
    }
    if (payload.code) product.code = this.normalizeText(payload.code);
    if (payload.name) product.name = payload.name;
    if (payload.category) product.category = payload.category;
    if (payload.description) product.description = payload.description;
    if (payload.price != null) product.price = Number(payload.price);
    if (payload.status) product.status = payload.status;
    return product;
  }

  updateProductStatus(productId: string, status: ProductStatus) {
    const product = this.products.find((p) => p.id === productId);
    if (!product) throw new NotFoundException('product not found');
    product.status = status;
    product.history.push({ action: `Status: ${status}`, by: 'admin', at: this.now() });
    return product;
  }

  deleteProduct(productId: string) {
    const idx = this.products.findIndex((p) => p.id === productId);
    if (idx === -1) throw new NotFoundException('product not found');
    const [removed] = this.products.splice(idx, 1);
    const stockIdx = this.stock.findIndex((s) => s.productCode === removed.code);
    if (stockIdx >= 0) this.stock.splice(stockIdx, 1);
    return { success: true };
  }

  private findApprovedProductByQuery(query: string) {
    const normalizedQuery = this.normalizeText(query);
    const approved = this.listApprovedProducts();

    const exact = approved.filter(
      (p) => this.normalizeText(p.code) === normalizedQuery || this.normalizeText(p.name) === normalizedQuery,
    );
    if (exact.length > 0) return { product: exact[0], ambiguous: false };

    const partial = approved.filter(
      (p) => this.normalizeText(p.code).includes(normalizedQuery) || this.normalizeText(p.name).includes(normalizedQuery),
    );
    if (partial.length === 1) return { product: partial[0], ambiguous: false };
    if (partial.length > 1) return { product: null, ambiguous: true };
    return { product: null, ambiguous: false };
  }

  listStock() {
    return this.stock;
  }

  listStockHistory() {
    return this.stockHistory;
  }

  addStock(
    query: string,
    quantity: number,
    actor?: { actorName?: string; actorCode?: string; source?: 'employee' | 'admin' | 'system' },
  ) {
    if (!query || quantity <= 0) throw new BadRequestException('query and quantity are required');
    const { product, ambiguous } = this.findApprovedProductByQuery(query);
    if (ambiguous) throw new BadRequestException('ambiguous product query');
    if (!product) throw new NotFoundException('approved product not found');

    const item = this.stock.find((s) => s.productCode === product.code);
    if (item) {
      item.quantity += quantity;
      this.stockHistory.unshift({
        id: this.uid(),
        type: 'entry',
        productCode: item.productCode,
        productName: item.productName,
        quantity,
        actorName: actor?.actorName || 'Sistema',
        actorCode: actor?.actorCode,
        source: actor?.source || 'system',
        timestamp: this.now(),
      });
      return item;
    }

    const newItem: StockItem = {
      productId: this.uid(),
      productCode: product.code,
      productName: product.name,
      quantity,
    };
    this.stock.push(newItem);
    this.stockHistory.unshift({
      id: this.uid(),
      type: 'entry',
      productCode: newItem.productCode,
      productName: newItem.productName,
      quantity,
      actorName: actor?.actorName || 'Sistema',
      actorCode: actor?.actorCode,
      source: actor?.source || 'system',
      timestamp: this.now(),
    });
    return newItem;
  }

  removeStock(
    query: string,
    quantity: number,
    actor?: { actorName?: string; actorCode?: string; source?: 'employee' | 'admin' | 'system' },
  ) {
    if (!query || quantity <= 0) throw new BadRequestException('query and quantity are required');
    const { product, ambiguous } = this.findApprovedProductByQuery(query);
    if (ambiguous) throw new BadRequestException('ambiguous product query');
    if (!product) throw new NotFoundException('approved product not found');

    const item = this.stock.find((s) => s.productCode === product.code);
    if (!item) throw new NotFoundException('stock item not found');
    if (item.quantity < quantity) throw new BadRequestException('insufficient stock');

    item.quantity -= quantity;
    if (item.quantity === 0) {
      const idx = this.stock.findIndex((s) => s.productCode === item.productCode);
      this.stock.splice(idx, 1);
    }
    const movementId = this.uid();
    this.stockHistory.unshift({
      id: this.uid(),
      type: 'exit',
      productCode: item.productCode,
      productName: item.productName,
      quantity,
      actorName: actor?.actorName || 'Sistema',
      actorCode: actor?.actorCode,
      source: actor?.source || 'system',
      timestamp: this.now(),
    });

    const exits: StockExit[] = Array.from({ length: quantity }).map(() => ({
      id: this.uid(),
      barcode: this.generateExitBarcode(),
      productCode: item.productCode,
      productName: item.productName,
      productPrice: product.price,
      movementId,
      actorName: actor?.actorName || 'Sistema',
      actorCode: actor?.actorCode,
      status: 'pending',
      createdAt: this.now(),
    }));
    this.stockExits.unshift(...exits);
    return { success: true, exits };
  }

  updateStockQuantity(productCode: string, quantity: number) {
    const item = this.stock.find((s) => s.productCode === this.normalizeText(productCode));
    if (!item) throw new NotFoundException('stock item not found');
    if (quantity < 0) throw new BadRequestException('quantity must be >= 0');

    item.quantity = quantity;
    if (item.quantity === 0) {
      const idx = this.stock.findIndex((s) => s.productCode === item.productCode);
      this.stock.splice(idx, 1);
    }
    return { success: true };
  }

  listPendingStockExits() {
    return this.stockExits.filter((exit) => exit.status === 'pending');
  }

  findPendingExitByBarcode(barcode: string) {
    const normalized = (barcode || '').trim();
    const exit = this.stockExits.find((item) => item.barcode === normalized);
    if (!exit) throw new NotFoundException('exit not found');
    return exit;
  }

  finalizeCheckoutByBarcodes(barcodes: string[], paidBy?: string) {
    if (!Array.isArray(barcodes) || barcodes.length === 0) {
      throw new BadRequestException('barcodes are required');
    }

    const uniqueBarcodes = Array.from(new Set(barcodes.map((code) => String(code || '').trim()).filter(Boolean)));
    const exits = uniqueBarcodes.map((barcode) => this.findPendingExitByBarcode(barcode));
    const alreadyPaid = exits.filter((item) => item.status === 'paid');
    if (alreadyPaid.length > 0) {
      throw new BadRequestException('one or more barcodes are already paid');
    }

    const paidAt = this.now();
    for (const exit of exits) {
      exit.status = 'paid';
      exit.paidAt = paidAt;
      exit.paidBy = paidBy;
    }

    const total = exits.reduce((sum, item) => sum + item.productPrice, 0);
    return {
      success: true,
      paidCount: exits.length,
      total,
      items: exits,
      paidAt,
    };
  }

  listRhDocuments(userId: string) {
    this.ensureUser(userId);
    return this.rhDocumentsByUser.get(userId) || [];
  }

  addRhDocument(userId: string, payload: Partial<RhDocument>) {
    this.ensureUser(userId);
    if (!payload.title) throw new BadRequestException('title is required');
    if (!payload.referenceUrl && !payload.fileBase64) {
      throw new BadRequestException('referenceUrl or file upload is required');
    }

    const document: RhDocument = {
      id: this.uid(),
      title: payload.title,
      category: payload.category || 'Geral',
      description: payload.description || '',
      referenceUrl: payload.referenceUrl,
      fileName: payload.fileName,
      fileType: payload.fileType,
      fileBase64: payload.fileBase64,
      fileSize: payload.fileSize,
      createdAt: this.now(),
    };
    const current = this.listRhDocuments(userId);
    this.rhDocumentsByUser.set(userId, [document, ...current]);
    return document;
  }

  removeRhDocument(userId: string, documentId: string) {
    this.ensureUser(userId);
    const current = this.listRhDocuments(userId);
    const next = current.filter((d) => d.id !== documentId);
    this.rhDocumentsByUser.set(userId, next);
    return { success: true };
  }

  getRhDocumentFile(userId: string, documentId: string) {
    this.ensureUser(userId);
    const doc = this.listRhDocuments(userId).find((d) => d.id === documentId);
    if (!doc || !doc.fileBase64 || !doc.fileType) throw new NotFoundException('file not found');
    return {
      fileName: doc.fileName || 'documento',
      fileType: doc.fileType,
      fileBuffer: Buffer.from(doc.fileBase64, 'base64'),
    };
  }

  listRhNotes(userId: string) {
    this.ensureUser(userId);
    return this.rhNotesByUser.get(userId) || [];
  }

  addRhNote(userId: string, payload: Partial<RhNote>) {
    this.ensureUser(userId);
    if (!payload.content) throw new BadRequestException('content is required');
    const note: RhNote = {
      id: this.uid(),
      content: payload.content,
      createdAt: this.now(),
      createdBy: payload.createdBy,
    };
    const current = this.listRhNotes(userId);
    this.rhNotesByUser.set(userId, [note, ...current]);
    return note;
  }

  removeRhNote(userId: string, noteId: string) {
    this.ensureUser(userId);
    const current = this.listRhNotes(userId);
    this.rhNotesByUser.set(
      userId,
      current.filter((n) => n.id !== noteId),
    );
    return { success: true };
  }

  listRhPayroll(userId: string) {
    this.ensureUser(userId);
    return (this.rhPayrollByUser.get(userId) || []).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  }

  saveRhPayrollMonth(userId: string, payload: Partial<RhPayrollMonth>) {
    const user = this.ensureUser(userId);
    if (!payload.monthKey) throw new BadRequestException('monthKey is required');

    const month: RhPayrollMonth = {
      id: this.uid(),
      monthKey: payload.monthKey,
      baseSalary: Number(payload.baseSalary ?? user.baseSalary ?? 0),
      voucherQuantity: Math.max(0, Math.trunc(Number(payload.voucherQuantity ?? 0))),
      voucherAmount: Number(payload.voucherAmount ?? 0),
      paidCash: Number(payload.paidCash ?? 0),
      paidBank: Number(payload.paidBank ?? 0),
      bonuses: Number(payload.bonuses ?? 0),
      discounts: Number(payload.discounts ?? 0),
      notes: String(payload.notes || ''),
      updatedAt: this.now(),
    };

    const current = this.listRhPayroll(userId).filter((m) => m.monthKey !== month.monthKey);
    this.rhPayrollByUser.set(userId, [month, ...current]);
    return month;
  }

  removeRhPayrollMonth(userId: string, monthKey: string) {
    this.ensureUser(userId);
    const current = this.listRhPayroll(userId);
    this.rhPayrollByUser.set(
      userId,
      current.filter((m) => m.monthKey !== monthKey),
    );
    return { success: true };
  }
}
