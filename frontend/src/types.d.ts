export type Role = 'Administrator' | 'Inventory Staff' | 'Cashier';

export type PeriodMode = 'daily' | 'date' | 'range' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'all';

export interface PeriodState {
    mode: PeriodMode;
    date: string;
    start: string;
    end: string;
    month: string;
    quarter: number;
    year: number;
}

export interface PeriodRange {
    start: Date | null;
    end: Date | null;
    label: string;
    shortLabel: string;
    detail: string;
}

export interface PeriodBucket {
    start: Date;
    end: Date;
    label: string;
}

export interface Product {
    id: string;
    sku: string;
    name: string;
    categoryId: string;
    price: number;
    cost: number;
    stock: number;
    minStock: number;
    active: boolean;
    image?: string;
    createdAt?: string;
    updatedAt?: string;

    [key: string]: unknown;
}

export interface Category {
    id: string;
    name: string;
    description?: string;
    color?: string;

    [key: string]: unknown;
}

export interface SaleItem {
    productId: string;
    name: string;
    sku: string;
    qty: number;
    price: number;
}

export interface Sale {
    id: string;
    numericId: number;
    customer: string;
    items: SaleItem[];
    total: number;
    payment: string;
    status: string;
    cashier: string;
    createdAt: string;
    completedAt?: string;
    refundedTotal?: number;
    returnStatus?: 'Partially returned' | 'Returned';
}

export interface CustomerReturn {
    id: string;
    numericId: number;
    saleId: string;
    customer: string;
    items: SaleItem[];
    total: number;
    reason: string;
    processedBy: string;
    createdAt: string;
}

export interface PurchaseOrder {
    id: string;
    numericId: number;
    productId: string;
    sku: string;
    productName: string;
    supplier: string;
    quantity: number;
    currentStock: number;
    minStock: number;
    unitCost: number;
    status: string;
    createdBy: string;
    createdAt: string;
}

export interface InventoryTransaction {
    id: string;
    type: string;
    title: string;
    productId: string;
    quantity: number;
    createdAt: string;
    note?: string;
}

export interface UserAccount {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: Role;
    active: boolean;
    emailVerified?: boolean;
    lastActive?: string;
    avatar?: string | null;
}

export interface AuthAccount {
    userId: string;
    name: string;
    email: string;
    password: string;
    role: Role;
    avatar?: string | null;
}

export interface Session {
    userId: string;
    name: string;
    email: string;
    role: Role;
    avatar?: string | null;
    mustChangePassword?: boolean;
    emailVerified?: boolean;
    remember: boolean;
}

export interface Profile {
    name: string;
    email: string;
    phone?: string;
    role: Role;
    avatar?: string | null;
    emailVerified?: boolean;

    [key: string]: unknown;
}

export interface StoreSettings {
    storeName: string;
    location: string;
    address?: string;
    phone: string;
    email: string;
    currency: string;
    lowStockAlerts: boolean;
    saleNotifications: boolean;
    weeklySummary: boolean;
    emailAlerts: boolean;
}

export interface ToastMessage {
    id: string;
    message: string;
    type: string;
    title?: string;
}

/**
 * Protected views always receive a signed-in session. The login screen only
 * reads settings and is rendered outside those protected views.
 */
export interface StoreValue {
    products: Product[];
    categories: Category[];
    sales: Sale[];
    returns: CustomerReturn[];
    purchaseOrders: PurchaseOrder[];
    transactions: InventoryTransaction[];
    users: UserAccount[];
    profile: Profile;
    settings: StoreSettings;
    session: Session;
    toasts: ToastMessage[];
    notify: (message: string, type?: string, title?: string) => string;
    ready?: boolean;
    dataVersion?: number;
    login: (account: AuthAccount, remember?: boolean) => void | Promise<void>;
    logout: () => void;

    [key: string]: any;
}