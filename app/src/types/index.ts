// Tipos de datos para VASKA

export interface Product {
  id: string;
  name: string;
  description: string;
  sizes: SizeOption[];
  images: string[]; // Hasta 3 imágenes
  category: string;
  isSpecial?: boolean;
  inStock: boolean;
  isVisible: boolean; // Para activar/desactivar producto
}

export interface SizeOption {
  id: string;
  size: string;
  price: number;
  servings: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  stamps: number;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  discountType: 'percentage' | 'fixed';
  validFrom: string; // Fecha inicio de validez
  validUntil: string; // Fecha fin de validez
  usageLimit: number;
  usageCount: number;
  isActive: boolean;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  couponCode?: string;
  discount: number;
  finalTotal: number;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  createdAt: string;
  whatsappLink: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  size: string;
  price: number;
  quantity: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  couponCode?: string;
  createdAt: string;
  notes?: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  size: string;
  price: number;
  quantity: number;
  total: number;
}

export interface PromotionBanner {
  id: string;
  imageUrl: string;
  width: number;
  height: number;
  isActive: boolean;
  createdAt: string;
}

export interface AppSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  whatsappNumber: string;
  businessName: string;
  tagline: string;
  instagramHandle: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  footerText: string;
  // Textos de las franjas (features)
  featureLoyaltyTitle: string;
  featureLoyaltyText: string;
  featureFreshTitle: string;
  featureFreshText: string;
  featureOrderTitle: string;
  featureOrderText: string;
  fontFamily: 'serif' | 'sans' | 'bobby' | 'bobby-soft' | 'montserrat' | 'poppins' | 'roboto';
  fontSize: 'small' | 'medium' | 'large';
}

export interface CartItem {
  product: Product;
  size: SizeOption;
  quantity: number;
}

export interface DeliveryAddress {
  id: string;
  address: string;
  lat: number;
  lng: number;
  distance: number;
  price: number;
}
