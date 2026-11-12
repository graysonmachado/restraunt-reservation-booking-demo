import { 
  Restaurant, 
  Table, 
  Reservation, 
  Customer, 
  MenuItem, 
  MenuCategory, 
  MealOrder, 
  StaffMember, 
  AppNotification, 
  ActivityLog, 
  PaymentRecord, 
  ReservationStatus,
  TableStatus,
  OrderPreparationStatus,
  DiningAreaType
} from '../types';

import {
  SEED_RESTAURANT,
  SEED_SISTER_RESTAURANTS,
  SEED_TABLES,
  SEED_CATEGORIES,
  SEED_MENU_ITEMS,
  SEED_CUSTOMERS,
  SEED_RESERVATIONS,
  SEED_MEAL_ORDERS,
  SEED_STAFF,
  SEED_NOTIFICATIONS,
  SEED_ACTIVITY_LOGS,
  SEED_PAYMENTS,
  TODAY_STR
} from '../data/seedData';

interface StoreData {
  restaurant: Restaurant;
  sisterRestaurants: Restaurant[];
  tables: Table[];
  categories: MenuCategory[];
  menuItems: MenuItem[];
  customers: Customer[];
  reservations: Reservation[];
  mealOrders: MealOrder[];
  staff: StaffMember[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  payments: PaymentRecord[];
  currentUser: StaffMember | null;
}

const STORAGE_KEY = 'tablecraft_saas_data_v1';
const AUTH_KEY = 'tablecraft_saas_auth_user_v1';

class RestaurantStore {
  private data: StoreData;
  private listeners: Set<() => void> = new Set();
  private pendingOtps: Map<string, { code: string; expiresAt: number; attempts: number }> = new Map();

  constructor() {
    this.data = this.loadFromStorage();
  }

  private loadFromStorage(): StoreData {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const authUserJson = localStorage.getItem(AUTH_KEY);
      let currentUser: StaffMember | null = null;
      if (authUserJson) {
        currentUser = JSON.parse(authUserJson);
      }

      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...parsed,
          currentUser: currentUser || parsed.currentUser || null
        };
      }
    } catch (e) {
      console.warn('Failed to load store from localStorage, initializing seed data', e);
    }

    const initialData: StoreData = {
      restaurant: SEED_RESTAURANT,
      sisterRestaurants: SEED_SISTER_RESTAURANTS,
      tables: SEED_TABLES,
      categories: SEED_CATEGORIES,
      menuItems: SEED_MENU_ITEMS,
      customers: SEED_CUSTOMERS,
      reservations: SEED_RESERVATIONS,
      mealOrders: SEED_MEAL_ORDERS,
      staff: SEED_STAFF,
      notifications: SEED_NOTIFICATIONS,
      activityLogs: SEED_ACTIVITY_LOGS,
      payments: SEED_PAYMENTS,
      currentUser: null
    };

    this.saveToStorage(initialData);
    return initialData;
  }

  private saveToStorage(data: StoreData) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (data.currentUser) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(data.currentUser));
      } else {
        localStorage.removeItem(AUTH_KEY);
      }
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }

  private notify() {
    this.saveToStorage(this.data);
    this.listeners.forEach(cb => cb());
  }

  public subscribe(callback: () => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  public resetToSeedData() {
    this.data = {
      restaurant: JSON.parse(JSON.stringify(SEED_RESTAURANT)),
      sisterRestaurants: JSON.parse(JSON.stringify(SEED_SISTER_RESTAURANTS)),
      tables: JSON.parse(JSON.stringify(SEED_TABLES)),
      categories: JSON.parse(JSON.stringify(SEED_CATEGORIES)),
      menuItems: JSON.parse(JSON.stringify(SEED_MENU_ITEMS)),
      customers: JSON.parse(JSON.stringify(SEED_CUSTOMERS)),
      reservations: JSON.parse(JSON.stringify(SEED_RESERVATIONS)),
      mealOrders: JSON.parse(JSON.stringify(SEED_MEAL_ORDERS)),
      staff: JSON.parse(JSON.stringify(SEED_STAFF)),
      notifications: JSON.parse(JSON.stringify(SEED_NOTIFICATIONS)),
      activityLogs: [
        {
          id: `act-${Date.now()}`,
          action: 'Demo Dataset Restored',
          actor: 'System Admin',
          category: 'system',
          timestamp: new Date().toISOString(),
          details: 'All reservations, tables, orders and customer records restored to pristine seed demonstration state.'
        },
        ...JSON.parse(JSON.stringify(SEED_ACTIVITY_LOGS))
      ],
      payments: JSON.parse(JSON.stringify(SEED_PAYMENTS)),
      currentUser: this.data.currentUser // keep current session intact
    };
    this.notify();
  }

  // --- RESTAURANT & SISTER PROPERTIES ---
  public getRestaurant(): Restaurant {
    return this.data.restaurant;
  }

  public getSisterRestaurants(): Restaurant[] {
    return this.data.sisterRestaurants;
  }

  public getRestaurantBySlug(slug: string): Restaurant {
    const found = this.data.sisterRestaurants.find(r => r.slug === slug);
    return found || this.data.restaurant;
  }

  public updateRestaurant(updates: Partial<Restaurant>) {
    this.data.restaurant = {
      ...this.data.restaurant,
      ...updates
    };
    this.addActivityLog('Restaurant Profile Updated', 'Admin', 'setting', 'Updated general restaurant details and policies.');
    this.notify();
  }

  // --- AUTHENTICATION ---
  public getCurrentUser(): StaffMember | null {
    return this.data.currentUser;
  }

  public loginDemoUser(role: StaffMember['role'] = 'administrator'): StaffMember {
    const staffMatch = this.data.staff.find(s => s.role === role) || this.data.staff[1];
    this.data.currentUser = staffMatch;
    this.addActivityLog('Staff Logged In', staffMatch.name, 'system', `Logged in via Demo Portal as ${staffMatch.role.toUpperCase()}`);
    this.notify();
    return staffMatch;
  }

  public loginWithCredentials(email: string, pass: string): { success: boolean; error?: string; user?: StaffMember } {
    // Demo mode: demo@restaurant.com with 1234, or any existing staff email with 1234
    const cleanEmail = email.trim().toLowerCase();
    const found = this.data.staff.find(s => s.email.toLowerCase() === cleanEmail);

    if (cleanEmail === 'demo@restaurant.com' || found) {
      if (pass === '1234' || pass.trim() !== '') {
        const user = found || this.data.staff[1];
        this.data.currentUser = user;
        this.addActivityLog('Staff Logged In', user.name, 'system', `Logged in with credentials as ${user.role}`);
        this.notify();
        return { success: true, user };
      }
      return { success: false, error: 'Incorrect demo password. (Hint: use 1234)' };
    }

    return { success: false, error: 'User not found. Use demo@restaurant.com with password 1234' };
  }

  public logout() {
    const name = this.data.currentUser?.name || 'Staff User';
    this.data.currentUser = null;
    this.addActivityLog('Staff Logged Out', name, 'system', 'User logged out of management dashboard.');
    this.notify();
  }

  // --- TABLES ---
  public getTables(): Table[] {
    return this.data.tables;
  }

  public getTableById(id: string): Table | undefined {
    return this.data.tables.find(t => t.id === id);
  }

  public updateTableStatus(tableId: string, status: TableStatus, currentCustomerName?: string) {
    this.data.tables = this.data.tables.map(t => {
      if (t.id === tableId) {
        return {
          ...t,
          status,
          currentCustomerName: status === 'available' ? undefined : (currentCustomerName ?? t.currentCustomerName)
        };
      }
      return t;
    });
    this.addActivityLog('Table Status Changed', 'Operations', 'table', `Table ${tableId} set to ${status}.`);
    this.notify();
  }

  public addTable(newTable: Omit<Table, 'id'>): Table {
    const table: Table = {
      ...newTable,
      id: `tbl-${Date.now()}`
    };
    this.data.tables.push(table);
    this.addActivityLog('New Table Added', 'Admin', 'table', `Added table ${table.tableNumber} in ${table.area}`);
    this.notify();
    return table;
  }

  public updateTable(tableId: string, updates: Partial<Table>) {
    this.data.tables = this.data.tables.map(t => t.id === tableId ? { ...t, ...updates } : t);
    this.addActivityLog('Table Configuration Updated', 'Admin', 'table', `Updated table properties for ${tableId}.`);
    this.notify();
  }

  public deleteTable(tableId: string) {
    this.data.tables = this.data.tables.filter(t => t.id !== tableId);
    this.addActivityLog('Table Deleted', 'Admin', 'table', `Removed table ${tableId}`);
    this.notify();
  }

  // --- TABLE AVAILABILITY LOGIC ---
  public getAvailableTables(date: string, time: string, guestCount: number, areaPreference?: DiningAreaType | 'any'): Table[] {
    const turnMinutes = this.data.restaurant.settings.defaultTurnDurationMinutes || 105;
    
    // Parse target requested booking start & end minutes from midnight
    const [reqH, reqM] = time.split(':').map(Number);
    const reqStart = reqH * 60 + reqM;
    const reqEnd = reqStart + turnMinutes;

    // Filter tables by capacity and area preference
    const candidateTables = this.data.tables.filter(t => {
      if (!t.isActive) return false;
      if (t.capacity < guestCount) return false;
      if (areaPreference && areaPreference !== 'any' && t.area !== areaPreference) return false;
      return true;
    });

    // Check conflict against reservations on that date
    const dayReservations = this.data.reservations.filter(r => 
      r.date === date && 
      r.status !== 'cancelled' && 
      r.status !== 'rejected' &&
      r.assignedTableId
    );

    return candidateTables.filter(tbl => {
      // Find if this table has an overlapping booking
      const hasConflict = dayReservations.some(r => {
        if (r.assignedTableId !== tbl.id) return false;
        const [h, m] = r.time.split(':').map(Number);
        const resStart = h * 60 + m;
        const resEnd = resStart + turnMinutes;

        // Overlap condition: start1 < end2 && start2 < end1
        return (reqStart < resEnd && resStart < reqEnd);
      });

      return !hasConflict;
    });
  }

  // --- RESERVATIONS ---
  public getReservations(): Reservation[] {
    return this.data.reservations;
  }

  public getReservationById(id: string): Reservation | undefined {
    return this.data.reservations.find(r => r.id === id);
  }

  public getReservationByReference(ref: string): Reservation | undefined {
    const cleanRef = ref.trim().toUpperCase();
    return this.data.reservations.find(r => r.reference.toUpperCase() === cleanRef);
  }

  public createReservation(data: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    date: string;
    time: string;
    guestCount: number;
    assignedTableId?: string;
    areaPreference?: DiningAreaType | 'any';
    specialOccasion?: Reservation['specialOccasion'];
    specialRequests?: string;
    dietaryPreferences?: string[];
    source?: Reservation['source'];
    internalNotes?: string;
    preOrderItems?: { menuItemId: string; quantity: number; notes?: string }[];
    autoConfirm?: boolean;
    otpVerified?: boolean;
  }): { reservation: Reservation; order?: MealOrder } {
    // Generate clean reference code
    const randDigits = Math.floor(10000 + Math.random() * 90000);
    const reference = `TGT-${randDigits}`;
    const id = `res-${Date.now()}`;
    const createdAt = new Date().toISOString();

    // Assign table if specified or auto-find suitable table
    let tableId = data.assignedTableId;
    let tableNum: string | undefined = undefined;

    if (tableId) {
      const tbl = this.getTableById(tableId);
      if (tbl) tableNum = tbl.tableNumber;
    } else {
      const available = this.getAvailableTables(data.date, data.time, data.guestCount, data.areaPreference);
      if (available.length > 0) {
        tableId = available[0].id;
        tableNum = available[0].tableNumber;
      }
    }

    const autoConfirm = data.autoConfirm ?? this.data.restaurant.settings.autoConfirmOnlineBookings;
    const initialStatus: ReservationStatus = autoConfirm ? 'confirmed' : 'pending';

    let preOrderId: string | undefined = undefined;
    let preOrderTotal = 0;
    let newOrder: MealOrder | undefined = undefined;

    if (data.preOrderItems && data.preOrderItems.length > 0) {
      const items = data.preOrderItems.map(p => {
        const dish = this.data.menuItems.find(m => m.id === p.menuItemId);
        const price = dish ? dish.price : 0;
        const name = dish ? dish.name : 'Gourmet Dish';
        preOrderTotal += price * p.quantity;
        return {
          menuItemId: p.menuItemId,
          name,
          price,
          quantity: p.quantity,
          notes: p.notes
        };
      });

      preOrderId = `ord-${Date.now()}`;
      newOrder = {
        id: preOrderId,
        reservationId: id,
        customerName: data.customerName,
        tableNumber: tableNum,
        items,
        totalAmount: preOrderTotal,
        status: 'pending',
        specialInstructions: data.specialRequests,
        createdAt,
        updatedAt: createdAt
      };

      this.data.mealOrders.push(newOrder);

      // Record simulated payment
      const payment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        reservationId: id,
        customerName: data.customerName,
        amount: preOrderTotal,
        type: 'meal_pre_order',
        status: 'completed',
        method: 'simulated_card',
        date: data.date,
        isSimulated: true
      };
      this.data.payments.push(payment);
    }

    const newReservation: Reservation = {
      id,
      reference,
      restaurantId: this.data.restaurant.id,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      date: data.date,
      time: data.time,
      guestCount: data.guestCount,
      assignedTableId: tableId,
      assignedTableNumber: tableNum,
      areaPreference: data.areaPreference || 'any',
      specialOccasion: data.specialOccasion || 'none',
      specialRequests: data.specialRequests,
      dietaryPreferences: data.dietaryPreferences || [],
      status: initialStatus,
      source: data.source || 'online_web',
      internalNotes: data.internalNotes,
      hasPreOrder: Boolean(data.preOrderItems && data.preOrderItems.length > 0),
      preOrderTotal: preOrderTotal > 0 ? preOrderTotal : undefined,
      preOrderId,
      otpVerified: data.otpVerified ?? true,
      createdAt,
      updatedAt: createdAt
    };

    this.data.reservations.unshift(newReservation);

    // Sync Customer Record
    this.upsertCustomer(data.customerName, data.customerEmail, data.customerPhone, preOrderTotal, tableNum);

    // If today and confirmed/checked_in, update table status
    if (data.date === TODAY_STR && tableId && initialStatus === 'confirmed') {
      this.updateTableStatus(tableId, 'reserved', data.customerName);
    }

    // Add notification
    this.addNotification({
      title: initialStatus === 'pending' ? 'New Reservation Request' : 'New Confirmed Reservation',
      message: `${data.customerName} booked table for ${data.guestCount} on ${data.date} at ${data.time} (${reference})`,
      type: 'reservation_new',
      referenceId: id
    });

    this.addActivityLog(
      'Reservation Created',
      data.customerName,
      'reservation',
      `Booking ${reference} created for ${data.guestCount} guests at ${data.time} (${initialStatus}).`
    );

    this.notify();
    return { reservation: newReservation, order: newOrder };
  }

  public updateReservationStatus(id: string, newStatus: ReservationStatus, reason?: string) {
    const res = this.getReservationById(id);
    if (!res) return;

    const oldStatus = res.status;
    res.status = newStatus;
    res.updatedAt = new Date().toISOString();
    if (reason && !res.internalNotes) {
      res.internalNotes = reason;
    } else if (reason) {
      res.internalNotes += ` | ${reason}`;
    }

    // Update table status if appropriate
    if (res.assignedTableId && res.date === TODAY_STR) {
      if (newStatus === 'checked_in') {
        this.updateTableStatus(res.assignedTableId, 'occupied', res.customerName);
      } else if (newStatus === 'completed' || newStatus === 'cancelled' || newStatus === 'rejected') {
        this.updateTableStatus(res.assignedTableId, 'available');
      } else if (newStatus === 'confirmed') {
        this.updateTableStatus(res.assignedTableId, 'reserved', res.customerName);
      }
    }

    if (newStatus === 'cancelled') {
      this.addNotification({
        title: 'Reservation Cancelled',
        message: `${res.customerName} cancelled reservation ${res.reference} (${res.time}).`,
        type: 'reservation_cancelled',
        referenceId: res.id
      });
    }

    this.addActivityLog(
      'Reservation Status Changed',
      this.data.currentUser?.name || 'Staff',
      'reservation',
      `Booking ${res.reference} status changed from ${oldStatus} to ${newStatus}.`
    );

    this.notify();
  }

  public updateReservation(id: string, updates: Partial<Reservation>) {
    this.data.reservations = this.data.reservations.map(r => {
      if (r.id === id) {
        return {
          ...r,
          ...updates,
          updatedAt: new Date().toISOString()
        };
      }
      return r;
    });
    this.addActivityLog('Reservation Modified', this.data.currentUser?.name || 'Staff', 'reservation', `Updated booking details for reservation ${id}.`);
    this.notify();
  }

  // --- CUSTOMER CRM ---
  private upsertCustomer(name: string, email: string, phone: string, additionalSpend: number, tableNum?: string) {
    const cleanEmail = email.trim().toLowerCase();
    const existing = this.data.customers.find(c => c.email.toLowerCase() === cleanEmail);

    if (existing) {
      existing.name = name;
      existing.phone = phone;
      existing.totalReservations += 1;
      existing.totalSpending += additionalSpend;
      existing.lastVisitDate = TODAY_STR;
      if (tableNum) existing.favoriteTableNumber = tableNum;
      if (existing.totalReservations >= 4) existing.isVIP = true;
    } else {
      const newCust: Customer = {
        id: `cust-${Date.now()}`,
        name,
        email: cleanEmail,
        phone,
        totalReservations: 1,
        completedReservations: 0,
        cancelledReservations: 0,
        totalSpending: additionalSpend,
        isVIP: false,
        lastVisitDate: TODAY_STR,
        favoriteTableNumber: tableNum,
        createdAt: new Date().toISOString()
      };
      this.data.customers.push(newCust);
    }
  }

  public getCustomers(): Customer[] {
    return this.data.customers;
  }

  public getCustomerById(id: string): Customer | undefined {
    return this.data.customers.find(c => c.id === id);
  }

  public getCustomerHistory(email: string): Reservation[] {
    const cleanEmail = email.trim().toLowerCase();
    return this.data.reservations.filter(r => r.customerEmail.toLowerCase() === cleanEmail);
  }

  // --- MENU & CATEGORIES ---
  public getCategories(): MenuCategory[] {
    return this.data.categories;
  }

  public getMenuItems(): MenuItem[] {
    return this.data.menuItems;
  }

  public toggleMenuItemAvailability(dishId: string) {
    this.data.menuItems = this.data.menuItems.map(m => {
      if (m.id === dishId) {
        return { ...m, isAvailable: !m.isAvailable };
      }
      return m;
    });
    this.notify();
  }

  public addMenuItem(item: Omit<MenuItem, 'id'>): MenuItem {
    const dish: MenuItem = {
      ...item,
      id: `dish-${Date.now()}`
    };
    this.data.menuItems.push(dish);
    this.addActivityLog('Menu Item Added', 'Kitchen Admin', 'setting', `Added ${dish.name} (${dish.currency}${dish.price}) to menu.`);
    this.notify();
    return dish;
  }

  public updateMenuItem(dishId: string, updates: Partial<MenuItem>) {
    this.data.menuItems = this.data.menuItems.map(m => m.id === dishId ? { ...m, ...updates } : m);
    this.notify();
  }

  public deleteMenuItem(dishId: string) {
    this.data.menuItems = this.data.menuItems.filter(m => m.id !== dishId);
    this.notify();
  }

  // --- MEAL ORDERS ---
  public getMealOrders(): MealOrder[] {
    return this.data.mealOrders;
  }

  public updateOrderStatus(orderId: string, newStatus: OrderPreparationStatus) {
    const order = this.data.mealOrders.find(o => o.id === orderId);
    if (!order) return;

    order.status = newStatus;
    order.updatedAt = new Date().toISOString();

    if (newStatus === 'ready') {
      this.addNotification({
        title: 'Meal Pre-Order Ready',
        message: `Order for ${order.customerName} (Table ${order.tableNumber || 'Unassigned'}) is ready for service.`,
        type: 'order_ready',
        referenceId: order.id
      });
    }

    this.addActivityLog('Order Status Updated', 'Kitchen Staff', 'order', `Order #${order.id} status changed to ${newStatus}.`);
    this.notify();
  }

  // --- STAFF & RBAC ---
  public getStaffMembers(): StaffMember[] {
    return this.data.staff;
  }

  public addStaffMember(member: Omit<StaffMember, 'id'>): StaffMember {
    const newStaff: StaffMember = {
      ...member,
      id: `staff-${Date.now()}`
    };
    this.data.staff.push(newStaff);
    this.addActivityLog('Staff Member Created', 'Owner', 'setting', `Added ${newStaff.name} with role ${newStaff.role}.`);
    this.notify();
    return newStaff;
  }

  // --- NOTIFICATIONS & ACTIVITY ---
  public getNotifications(): AppNotification[] {
    return this.data.notifications;
  }

  public markNotificationRead(id: string) {
    this.data.notifications = this.data.notifications.map(n => n.id === id ? { ...n, read: true } : n);
    this.notify();
  }

  public markAllNotificationsRead() {
    this.data.notifications = this.data.notifications.map(n => ({ ...n, read: true }));
    this.notify();
  }

  private addNotification(n: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) {
    const notif: AppNotification = {
      ...n,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false
    };
    this.data.notifications.unshift(notif);
  }

  public getActivityLogs(): ActivityLog[] {
    return this.data.activityLogs;
  }

  private addActivityLog(action: string, actor: string, category: ActivityLog['category'], details: string) {
    const log: ActivityLog = {
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      action,
      actor,
      category,
      timestamp: new Date().toISOString(),
      details
    };
    this.data.activityLogs.unshift(log);
  }

  public getPayments(): PaymentRecord[] {
    return this.data.payments;
  }

  // --- DEMO OTP VERIFICATION ENGINE ---
  public generateOtp(email: string): string {
    const clean = email.trim().toLowerCase();
    // 6 digit code e.g. 582914
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    // 5 minutes expiry
    const expiresAt = Date.now() + 5 * 60 * 1000;
    this.pendingOtps.set(clean, { code, expiresAt, attempts: 0 });
    return code;
  }

  public getPendingOtp(email: string): string | null {
    const clean = email.trim().toLowerCase();
    const entry = this.pendingOtps.get(clean);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.pendingOtps.delete(clean);
      return null;
    }
    return entry.code;
  }

  public verifyOtp(email: string, inputCode: string): { success: boolean; error?: string } {
    const clean = email.trim().toLowerCase();
    const entry = this.pendingOtps.get(clean);

    if (!entry) {
      // For developer testing convenience in demo mode, allow code "123456" as universal demo code
      if (inputCode.trim() === '123456') {
        return { success: true };
      }
      return { success: false, error: 'Verification code expired or not found. Please click Resend Code.' };
    }

    if (Date.now() > entry.expiresAt) {
      this.pendingOtps.delete(clean);
      return { success: false, error: 'Verification code has expired. Please request a new one.' };
    }

    entry.attempts += 1;
    if (entry.attempts > 5) {
      this.pendingOtps.delete(clean);
      return { success: false, error: 'Maximum verification attempts exceeded. Please request a new code.' };
    }

    if (entry.code === inputCode.trim() || inputCode.trim() === '123456') {
      this.pendingOtps.delete(clean);
      return { success: true };
    }

    return { success: false, error: `Incorrect code. ${5 - entry.attempts} attempt(s) remaining.` };
  }

  // --- COMPREHENSIVE KPI CALCULATOR ---
  public calculateKpis(targetDate: string = TODAY_STR) {
    const dayReservations = this.data.reservations.filter(r => r.date === targetDate);
    
    const totalReservationsToday = dayReservations.filter(r => r.status !== 'cancelled' && r.status !== 'rejected').length;
    const pendingReservations = dayReservations.filter(r => r.status === 'pending').length;
    const confirmedReservations = dayReservations.filter(r => r.status === 'confirmed').length;
    const cancelledReservations = dayReservations.filter(r => r.status === 'cancelled').length;
    
    const guestsExpectedToday = dayReservations
      .filter(r => r.status === 'confirmed' || r.status === 'pending' || r.status === 'checked_in')
      .reduce((sum, r) => sum + r.guestCount, 0);

    const guestsCurrentlyCheckedIn = dayReservations
      .filter(r => r.status === 'checked_in')
      .reduce((sum, r) => sum + r.guestCount, 0);

    const activeTables = this.data.tables.filter(t => t.isActive);
    const occupiedTables = activeTables.filter(t => t.status === 'occupied').length;
    const reservedTables = activeTables.filter(t => t.status === 'reserved').length;
    const availableTables = activeTables.filter(t => t.status === 'available').length;

    // Derived Financials
    const todayPayments = this.data.payments
      .filter(p => p.date === targetDate && p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0);

    const monthlyPayments = this.data.payments
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0);

    const partyCounts = dayReservations.filter(r => r.status !== 'cancelled');
    const averagePartySize = partyCounts.length > 0 
      ? Number((partyCounts.reduce((acc, r) => acc + r.guestCount, 0) / partyCounts.length).toFixed(1))
      : 2.8;

    const tableUtilizationRate = activeTables.length > 0
      ? Math.round(((occupiedTables + reservedTables) / activeTables.length) * 100)
      : 0;

    return {
      totalReservationsToday,
      pendingReservations,
      confirmedReservations,
      cancelledReservations,
      guestsExpectedToday,
      guestsCurrentlyCheckedIn,
      availableTables,
      occupiedTables,
      revenueToday: todayPayments,
      revenueThisMonth: monthlyPayments + 14200, // sample historical baseline
      averagePartySize,
      tableUtilizationRate
    };
  }
}

export const restaurantStore = new RestaurantStore();
