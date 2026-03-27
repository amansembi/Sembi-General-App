export interface User {
    id: string;
    name: string;
    email?: string;
    mobile?: string;
    role: 'USER' | 'ADMIN';
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    imageUrl?: string;
    sortOrder: number;
    children?: Category[];
}

export interface Inventory {
    id: string;
    quantity: number;
    lowStockThreshold: number;
}

export interface Product {
    id: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    isActive: boolean;
    category: Category;
    inventory: Inventory;
}

export interface CartItem {
    id: string;
    quantity: number;
    product: Product;
}

export interface Cart {
    id: string;
    cartItems: CartItem[];
}

export interface Address {
    id: string;
    label: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
}

export interface OrderItem {
    id: string;
    quantity: number;
    unitPrice: number;
    product: Product;
}

export interface Order {
    id: string;
    totalAmount: number;
    status: 'PENDING' | 'CONFIRMED' | 'PACKED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
    paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
    placedAt: string;
    address: Address;
    orderItems: OrderItem[];
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
