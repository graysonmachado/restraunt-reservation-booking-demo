// TableCraft SaaS Type Definitions

export type DiningAreaType = 'main_dining' | 'garden_terrace' | 'cellar_private' | 'chefs_counter';

export type TableStatus = 'available' | 'reserved' | 'occupied' | 'cleaning' | 'unavailable';

export type TableShape = 'round' | 'rectangular' | 'square' | 'booth';

export interface Table {
  id: string;
  tableNumber: string;
  capacity: number;
  minCapacity: number;
  area: DiningAreaType;
  shape: TableShape;
  status: TableStatus;
  currentReservationId?: string;
  currentCustomerName?: string;
  posX: number; // Floor plan X coordinate (0-100%)
  posY: number; // Floor plan Y coordinate (0-100%)
  isActive: boolean;
  notes?: string;
}

export type ReservationStatus = 
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'cancelled'
  | 'rejected'
  | 'no_show';

export type BookingSource = 'online_web' | 'phone' | 'walk_in' | 'concierge' | 'vip_direct';

export interface PreOrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export type OrderPreparationStatus = 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'cancelled';

export interface MealOrder {
  id: string;
  reservationId: string;
  customerName: string;
  tableNumber?: string;
  items: PreOrderItem[];
  totalAmount: number;
  status: OrderPreparationStatus;
  specialInstructions?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  id: string;
  reference: string; // e.g., TGT-74891
  restaurantId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24-hour e.g. "19:30")
  guestCount: number;
  assignedTableId?: string;
  assignedTableNumber?: string;
  areaPreference: DiningAreaType | 'any';
  specialOccasion?: 'birthday' | 'anniversary' | 'business' | 'date_night' | 'celebration' | 'none';
  specialRequests?: string;
  dietaryPreferences?: string[];
  status: ReservationStatus;
  source: BookingSource;
  internalNotes?: string;
  hasPreOrder: boolean;
  preOrderTotal?: number;
  preOrderId?: string;
  otpVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalReservations: number;
  completedReservations: number;
  cancelledReservations: number;
  totalSpending: number;
  isVIP: boolean;
  lastVisitDate?: string;
  dietaryPreferences?: string[];
  favoriteTableNumber?: string;
  notes?: string;
  createdAt: string;
}

export type DietaryBadge = 'vegetarian' | 'vegan' | 'gluten_free' | 'dairy_free' | 'halal' | 'nut_free' | 'chef_signature';

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  imageUrl: string;
  dietary: DietaryBadge[];
  allergens?: string[];
  isAvailable: boolean;
  isPopular?: boolean;
  prepTimeMinutes?: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  displayOrder: number;
}

export interface RestaurantFacility {
  id: string;
  name: string;
  iconName: string;
  description: string;
}

export interface DiningAreaConfig {
  id: DiningAreaType;
  name: string;
  description: string;
  indoor: boolean;
  capacity: number;
}

export interface RestaurantOperatingHours {
  openTime: string;
  closeTime: string;
  closedDays: number[]; // 0 = Sunday, 1 = Monday, etc.
}

export interface RestaurantSettings {
  autoConfirmOnlineBookings: boolean;
  defaultTurnDurationMinutes: number; // e.g. 90 or 120 mins
  slotIntervalMinutes: number; // 15 or 30 mins
  maxPartySizeOnline: number; // e.g. 10
  minNoticeHours: number; // e.g. 2 hours
  maxAdvanceDays: number; // e.g. 60 days
  cancellationDeadlineHours: number; // e.g. 6 hours
  requireDepositForLargeParties: boolean;
  depositAmountPerPerson: number;
  simulatedPaymentsEnabled: boolean;
}

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  cuisine: string;
  priceRange: '$$' | '$$$' | '$$$$';
  rating: number;
  reviewCount: number;
  coverImage: string;
  galleryImages: string[];
  logoUrl: string;
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
    neighborhood: string;
  };
  contact: {
    phone: string;
    email: string;
    website: string;
  };
  dressCode: string;
  parkingInfo: string;
  accessibilityInfo: string;
  operatingHours: RestaurantOperatingHours;
  facilities: string[];
  diningAreas: DiningAreaConfig[];
  settings: RestaurantSettings;
}

export type StaffRole = 'owner' | 'administrator' | 'manager' | 'reservation_staff' | 'kitchen_staff';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  avatarUrl: string;
  active: boolean;
  lastLogin?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'reservation_new' | 'reservation_cancelled' | 'guest_checked_in' | 'order_ready' | 'table_alert' | 'system';
  referenceId?: string; // reservationId or orderId
  timestamp: string;
  read: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  actor: string;
  category: 'reservation' | 'table' | 'order' | 'customer' | 'setting' | 'system';
  timestamp: string;
  details: string;
}

export interface PaymentRecord {
  id: string;
  reservationId: string;
  customerName: string;
  amount: number;
  type: 'meal_pre_order' | 'reservation_deposit' | 'table_bill';
  status: 'completed' | 'refunded' | 'pending';
  method: 'credit_card' | 'apple_pay' | 'simulated_card';
  date: string;
  isSimulated: boolean;
}
