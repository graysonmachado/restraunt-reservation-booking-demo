import React, { useState, useEffect } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { Restaurant, Table, MenuItem, DiningAreaType } from '../../types';
import { navigate } from '../../router';
import { 
  Calendar, 
  Clock, 
  Users, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  AlertCircle, 
  Utensils, 
  KeyRound, 
  ShieldCheck, 
  Printer, 
  Copy, 
  Sparkles,
  MapPin
} from 'lucide-react';

export const BookingWizard: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const restaurant = restaurantStore.getRestaurant();
  const sisterRestaurants = restaurantStore.getSisterRestaurants();
  const menuItems = restaurantStore.getMenuItems();
  const categories = restaurantStore.getCategories();

  // Wizard State
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>(restaurant.id);
  const [date, setDate] = useState<string>('2026-11-12');
  const [time, setTime] = useState<string>('19:00');
  const [guestCount, setGuestCount] = useState<number>(2);
  const [areaPreference, setAreaPreference] = useState<DiningAreaType | 'any'>('any');
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  
  // Customer details
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [specialOccasion, setSpecialOccasion] = useState<string>('none');
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);
  
  // Optional Pre-Orders: Map of menuItemId -> quantity
  const [preOrders, setPreOrders] = useState<Record<string, number>>({});
  const [activeMenuCategory, setActiveMenuCategory] = useState<string>(categories[0]?.id || 'cat-starters');

  // Email OTP state
  const [otpCode, setOtpCode] = useState<string>('');
  const [generatedDemoOtp, setGeneratedDemoOtp] = useState<string>('');
  const [otpError, setOtpError] = useState<string>('');
  const [otpResendCountdown, setOtpResendCountdown] = useState<number>(0);
  const [otpCopied, setOtpCopied] = useState<boolean>(false);

  // Confirmed Result
  const [confirmedBooking, setConfirmedBooking] = useState<{
    reference: string;
    tableNumber?: string;
    status: string;
    totalAmount?: number;
  } | null>(null);

  // Available tables query
  const availableTables = restaurantStore.getAvailableTables(date, time, guestCount, areaPreference);
  const allTables = restaurantStore.getTables().filter(t => t.isActive);

  // Pre-order totals calculation
  const preOrderItemsList = Object.entries(preOrders)
    .filter(([_, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = menuItems.find(m => m.id === id);
      return { item, quantity: qty, subtotal: (item?.price || 0) * qty };
    });

  const preOrderGrandTotal = preOrderItemsList.reduce((sum, item) => sum + item.subtotal, 0);

  // Auto-generate OTP when reaching Step 5 (Verification)
  useEffect(() => {
    if (step === 5 && customerEmail) {
      handleSendOtp();
    }
  }, [step]);

  // Countdown timer for OTP
  useEffect(() => {
    let timer: any;
    if (otpResendCountdown > 0) {
      timer = setTimeout(() => setOtpResendCountdown(otpResendCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpResendCountdown]);

  const handleSendOtp = () => {
    if (!customerEmail) return;
    const code = restaurantStore.generateOtp(customerEmail);
    setGeneratedDemoOtp(code);
    setOtpResendCountdown(60);
    setOtpError('');
  };

  const handleCopyDemoOtp = () => {
    if (generatedDemoOtp) {
      navigator.clipboard.writeText(generatedDemoOtp);
      setOtpCode(generatedDemoOtp);
      setOtpCopied(true);
      setTimeout(() => setOtpCopied(false), 2000);
    }
  };

  const handleFinalSubmit = () => {
    // Verify OTP
    const verifyResult = restaurantStore.verifyOtp(customerEmail, otpCode);
    if (!verifyResult.success) {
      setOtpError(verifyResult.error || 'Invalid verification code.');
      return;
    }

    // Prepare pre-orders array
    const formattedPreOrders = Object.entries(preOrders)
      .filter(([_, qty]) => qty > 0)
      .map(([menuItemId, quantity]) => ({ menuItemId, quantity }));

    // Create reservation in centralized store
    const { reservation } = restaurantStore.createReservation({
      customerName,
      customerEmail,
      customerPhone,
      date,
      time,
      guestCount,
      assignedTableId: selectedTableId || undefined,
      areaPreference,
      specialOccasion: specialOccasion as any,
      specialRequests,
      dietaryPreferences,
      source: 'online_web',
      preOrderItems: formattedPreOrders,
      otpVerified: true
    });

    setConfirmedBooking({
      reference: reservation.reference,
      tableNumber: reservation.assignedTableNumber,
      status: reservation.status,
      totalAmount: preOrderGrandTotal > 0 ? preOrderGrandTotal : undefined
    });

    setStep(6); // Confirmation screen
  };

  const handleDietaryToggle = (item: string) => {
    if (dietaryPreferences.includes(item)) {
      setDietaryPreferences(dietaryPreferences.filter(d => d !== item));
    } else {
      setDietaryPreferences([...dietaryPreferences, item]);
    }
  };

  const updatePreOrderQty = (itemId: string, delta: number) => {
    const current = preOrders[itemId] || 0;
    const next = Math.max(0, current + delta);
    setPreOrders({
      ...preOrders,
      [itemId]: next
    });
  };

  // Time slot options
  const lunchSlots = ['12:00', '12:30', '13:00', '13:30', '14:00'];
  const dinnerSlots = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      
      {/* Step Tracker */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs text-neutral-400 font-medium mb-3">
          <span className={step >= 1 ? 'text-amber-400 font-semibold' : ''}>1. Schedule</span>
          <span className={step >= 2 ? 'text-amber-400 font-semibold' : ''}>2. Table</span>
          <span className={step >= 3 ? 'text-amber-400 font-semibold' : ''}>3. Details</span>
          <span className={step >= 4 ? 'text-amber-400 font-semibold' : ''}>4. Pre-Order</span>
          <span className={step >= 5 ? 'text-amber-400 font-semibold' : ''}>5. Verify</span>
          <span className={step === 6 ? 'text-amber-400 font-semibold' : ''}>6. Done</span>
        </div>
        <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-amber-400 h-full transition-all duration-300"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>
      </div>

      {/* STEP 1: Date, Time & Guests */}
      {step === 1 && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-display font-medium text-neutral-100">
              Select Dining Schedule
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              Choose your preferred date, time slot, and party size at The Grand Table.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Restaurant Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Restaurant
              </label>
              <select
                value={selectedRestaurantId}
                onChange={(e) => setSelectedRestaurantId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              >
                {sisterRestaurants.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} – {r.address.neighborhood} ({r.cuisine})
                  </option>
                ))}
              </select>
            </div>

            {/* Date Picker */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Reservation Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 pl-9 pr-3 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Party Size Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider flex items-center justify-between">
              <span>Number of Guests</span>
              <span className="text-amber-400 font-mono">{guestCount} {guestCount === 1 ? 'Guest' : 'Guests'}</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(num => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setGuestCount(num)}
                  className={`w-11 h-11 rounded-lg text-sm font-semibold transition-all cursor-pointer font-mono ${
                    guestCount === num 
                      ? 'bg-amber-400 text-neutral-950 shadow-md shadow-amber-400/20' 
                      : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Time Slots */}
          <div className="space-y-4">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Available Seating Times
            </label>
            
            <div>
              <span className="text-xs text-neutral-500 block mb-2 font-medium">Lunch Service</span>
              <div className="flex flex-wrap gap-2">
                {lunchSlots.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTime(slot)}
                    className={`px-4 py-2 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                      time === slot
                        ? 'bg-amber-400 text-neutral-950 shadow-md'
                        : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-xs text-neutral-500 block mb-2 font-medium">Evening Gastronomy</span>
              <div className="flex flex-wrap gap-2">
                {dinnerSlots.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTime(slot)}
                    className={`px-4 py-2 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                      time === slot
                        ? 'bg-amber-400 text-neutral-950 shadow-md'
                        : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex justify-end">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-400/10"
            >
              <span>Continue to Table Selection</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Table Selection & Dining Area */}
      {step === 2 && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-display font-medium text-neutral-100">
                Choose Dining Area & Table
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Showing live availability for {guestCount} guests on {date} at {time}.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono text-emerald-400 font-semibold block">
                {availableTables.length} Tables Available
              </span>
              <span className="text-[11px] text-neutral-500">Live Inventory</span>
            </div>
          </div>

          {/* Dining Area Filter */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'any', label: 'All Dining Areas' },
              { id: 'main_dining', label: 'Main Dining Hall' },
              { id: 'garden_terrace', label: 'Garden Terrace' },
              { id: 'cellar_private', label: 'Cellar Suite' },
              { id: 'chefs_counter', label: "Chef's Counter" }
            ].map(area => (
              <button
                key={area.id}
                type="button"
                onClick={() => {
                  setAreaPreference(area.id as any);
                  setSelectedTableId('');
                }}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors cursor-pointer ${
                  areaPreference === area.id
                    ? 'bg-neutral-100 text-neutral-900 font-semibold'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {area.label}
              </button>
            ))}
          </div>

          {/* Visual Interactive Table Grid */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {allTables
                .filter(t => areaPreference === 'any' || t.area === areaPreference)
                .map(tbl => {
                  const isAvailable = availableTables.some(a => a.id === tbl.id);
                  const isSelected = selectedTableId === tbl.id;
                  const fitsCapacity = tbl.capacity >= guestCount;

                  return (
                    <button
                      key={tbl.id}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedTableId(tbl.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all relative ${
                        !isAvailable
                          ? 'opacity-35 bg-neutral-950 border-neutral-900 cursor-not-allowed'
                          : isSelected
                          ? 'bg-amber-950/40 border-amber-400 ring-1 ring-amber-400 shadow-lg'
                          : 'bg-neutral-950 border-neutral-800 hover:border-neutral-600 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono font-bold text-sm text-neutral-100">
                          Table {tbl.tableNumber}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <span>{tbl.capacity} max</span>
                        </span>
                      </div>

                      <div className="text-[11px] text-neutral-400 capitalize">
                        {tbl.area.replace('_', ' ')} · {tbl.shape}
                      </div>

                      {tbl.notes && (
                        <div className="text-[10px] text-amber-500/80 mt-1 truncate">
                          {tbl.notes}
                        </div>
                      )}

                      <div className="mt-2 text-[10px] font-mono">
                        {isAvailable ? (
                          <span className="text-emerald-400 font-medium">● Available</span>
                        ) : !fitsCapacity ? (
                          <span className="text-neutral-500">Party exceeds size</span>
                        ) : (
                          <span className="text-neutral-500">Reserved for slot</span>
                        )}
                      </div>
                    </button>
                  );
                })}
            </div>

            <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800/80 text-xs text-neutral-400 flex items-center justify-between">
              <span>Selected Preference:</span>
              <span className="font-medium text-amber-300">
                {selectedTableId 
                  ? `Specific Table ${allTables.find(t => t.id === selectedTableId)?.tableNumber}`
                  : 'Best Available Table Assigned by Host'}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2.5 text-xs text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-400/10"
            >
              <span>Customer Details</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Customer Details */}
      {step === 3 && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-display font-medium text-neutral-100">
              Primary Guest Contact
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              No account required. We will send your verification code and reservation pass to this email.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Lady Victoria Finch or Julian Rossi"
                className="w-full bg-neutral-950 border border-neutral-700 px-3.5 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Email Address * (For OTP Verification)
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="guest@example.com"
                className="w-full bg-neutral-950 border border-neutral-700 px-3.5 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+44 7700 900123"
                className="w-full bg-neutral-950 border border-neutral-700 px-3.5 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Dining Occasion (Optional)
              </label>
              <select
                value={specialOccasion}
                onChange={(e) => setSpecialOccasion(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3.5 py-2.5 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              >
                <option value="none">Casual Fine Dining</option>
                <option value="birthday">Birthday Celebration</option>
                <option value="anniversary">Anniversary</option>
                <option value="business">Corporate / Business Dinner</option>
                <option value="date_night">Romantic Date Night</option>
                <option value="celebration">Special Occasion</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Dietary Preferences
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                {['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Nut Allergy', 'No Shellfish'].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDietaryToggle(d)}
                    className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer ${
                      dietaryPreferences.includes(d)
                        ? 'bg-amber-400 text-neutral-950 font-medium'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Special Requests or Seating Preferences (Optional)
              </label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="e.g. Quiet booth preferred, celebrating engagement, chilled Champagne upon arrival"
                className="w-full bg-neutral-950 border border-neutral-700 px-3.5 py-2 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2.5 text-xs text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              disabled={!customerName || !customerEmail || !customerPhone}
              onClick={() => setStep(4)}
              className="px-6 py-3 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-950 font-semibold text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-400/10"
            >
              <span>Optional Meal Pre-Ordering</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Optional Meal Pre-Ordering */}
      {step === 4 && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-display font-medium text-neutral-100">
                Optional Culinary Pre-Order
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Select signature creations to be prepared fresh for your arrival, or skip to order at table.
              </p>
            </div>
            {preOrderGrandTotal > 0 && (
              <div className="text-right bg-neutral-950 px-4 py-2 rounded-xl border border-neutral-800">
                <span className="text-[11px] text-neutral-400 block">Pre-Order Total</span>
                <span className="text-lg font-bold font-mono text-amber-400">£{preOrderGrandTotal}</span>
              </div>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-neutral-800">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveMenuCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeMenuCategory === cat.id
                    ? 'bg-amber-400 text-neutral-950 font-semibold'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Dishes list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {menuItems
              .filter(m => m.categoryId === activeMenuCategory && m.isAvailable)
              .map(item => {
                const qty = preOrders[item.id] || 0;
                return (
                  <div 
                    key={item.id}
                    className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-start gap-3 justify-between"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-neutral-100">{item.name}</div>
                      <p className="text-[11px] text-neutral-400 line-clamp-2">{item.description}</p>
                      <div className="text-xs font-mono font-semibold text-amber-400 pt-1">
                        £{item.price}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-lg p-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updatePreOrderQty(item.id, -1)}
                        className="w-6 h-6 rounded bg-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center text-sm font-bold"
                      >
                        -
                      </button>
                      <span className="w-5 text-center text-xs font-mono font-bold text-neutral-100">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updatePreOrderQty(item.id, 1)}
                        className="w-6 h-6 rounded bg-amber-400 text-neutral-950 hover:bg-amber-300 flex items-center justify-center text-sm font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
            <button
              onClick={() => setStep(3)}
              className="px-4 py-2.5 text-xs text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setStep(5)}
                className="px-4 py-2.5 text-xs text-neutral-400 hover:text-neutral-200 transition-colors"
              >
                Skip Pre-Ordering
              </button>
              <button
                onClick={() => setStep(5)}
                className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-400/10"
              >
                <span>Review & Verify</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: Review & DEMO OTP Email Verification */}
      {step === 5 && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-display font-medium text-neutral-100">
              Review & Email Verification
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              Verify your email with the 6-digit one-time code to secure your table reservation.
            </p>
          </div>

          {/* Booking Summary Card */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <span className="font-semibold text-neutral-200">{restaurant.name}</span>
              <span className="text-amber-400 font-mono">{date} at {time}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-neutral-400">
              <div>Party: <span className="text-neutral-200 font-medium">{guestCount} Guests</span></div>
              <div>Table: <span className="text-neutral-200 font-medium">{selectedTableId ? allTables.find(t => t.id === selectedTableId)?.tableNumber : 'Host Allocated'}</span></div>
              <div>Guest: <span className="text-neutral-200 font-medium">{customerName}</span></div>
              <div>Phone: <span className="text-neutral-200 font-mono">{customerPhone}</span></div>
            </div>

            {preOrderItemsList.length > 0 && (
              <div className="pt-2 border-t border-neutral-800">
                <span className="font-semibold text-neutral-300 block mb-1">Pre-Ordered Culinary Selections:</span>
                <div className="space-y-1">
                  {preOrderItemsList.map((p, idx) => (
                    <div key={idx} className="flex justify-between text-neutral-400">
                      <span>{p.quantity}x {p.item?.name}</span>
                      <span className="font-mono text-neutral-200">£{p.subtotal}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1 border-t border-neutral-800 font-semibold text-amber-400">
                    <span>Pre-Order Total</span>
                    <span className="font-mono">£{preOrderGrandTotal}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* DEMO OTP TESTING BANNER (Clearly identified) */}
          <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-amber-300 font-semibold text-xs">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>DEMO OTP MODE ACTIVE</span>
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                Simulated Delivery
              </span>
            </div>
            
            <p className="text-xs text-neutral-300 leading-relaxed">
              No live email transport is currently connected. Your simulated 6-digit verification code is generated below:
            </p>

            <div className="flex items-center justify-between p-3 bg-neutral-950/80 rounded-lg border border-amber-500/30">
              <div>
                <span className="text-[10px] text-neutral-500 uppercase block font-mono">Verification Code</span>
                <span className="text-2xl font-bold font-mono tracking-widest text-amber-400">
                  {generatedDemoOtp || '------'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyDemoOtp}
                className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold rounded transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{otpCopied ? 'Pasted!' : 'Auto-Fill Code'}</span>
              </button>
            </div>
          </div>

          {/* OTP Input Form */}
          <div className="space-y-3 max-w-sm">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Enter 6-Digit Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-neutral-950 border border-neutral-700 px-4 py-2.5 rounded-lg text-lg text-center font-mono tracking-widest text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            {otpError && (
              <p className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{otpError}</span>
              </p>
            )}

            <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
              <span>Code sent to {customerEmail}</span>
              <button
                type="button"
                disabled={otpResendCountdown > 0}
                onClick={handleSendOtp}
                className="text-amber-400 hover:underline disabled:text-neutral-600 disabled:no-underline cursor-pointer"
              >
                {otpResendCountdown > 0 ? `Resend in ${otpResendCountdown}s` : 'Resend Code'}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
            <button
              onClick={() => setStep(4)}
              className="px-4 py-2.5 text-xs text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleFinalSubmit}
              disabled={otpCode.length < 6}
              className="px-7 py-3 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-950 font-semibold text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-400/20"
            >
              <Check className="w-4 h-4" />
              <span>Confirm Reservation</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: Confirmation Pass */}
      {step === 6 && confirmedBooking && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-10 space-y-8 text-center">
          <div className="w-16 h-16 bg-emerald-950/60 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-emerald-400">
            <Check className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
              Reservation Confirmed
            </span>
            <h2 className="text-3xl font-display font-medium text-neutral-100">
              We Look Forward to Welcoming You
            </h2>
            <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">
              Your table is reserved at The Grand Table Mayfair. A confirmation pass has been recorded in the platform database.
            </p>
          </div>

          {/* Printable Ticket Pass */}
          <div className="max-w-md mx-auto p-6 bg-neutral-950 rounded-xl border border-neutral-800 text-left space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-neutral-800 pb-4">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500 block">
                  Booking Reference
                </span>
                <span className="text-2xl font-bold font-mono text-amber-400 tracking-wide">
                  {confirmedBooking.reference}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500 block">
                  Status
                </span>
                <span className="text-xs font-semibold uppercase text-emerald-400 font-mono">
                  {confirmedBooking.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-neutral-500 block">Date & Time</span>
                <span className="text-neutral-200 font-medium">{date} at {time}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Party Size</span>
                <span className="text-neutral-200 font-medium">{guestCount} Guests</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Assigned Table</span>
                <span className="text-neutral-200 font-medium">Table {confirmedBooking.tableNumber || 'Assigned on arrival'}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Primary Guest</span>
                <span className="text-neutral-200 font-medium">{customerName}</span>
              </div>
            </div>

            {confirmedBooking.totalAmount && (
              <div className="p-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs flex justify-between items-center">
                <span className="text-neutral-400">Pre-Ordered Culinary Total:</span>
                <span className="text-amber-400 font-mono font-semibold">£{confirmedBooking.totalAmount}</span>
              </div>
            )}

            <div className="pt-3 border-t border-neutral-800 text-[11px] text-neutral-500 leading-relaxed">
              📍 42 Berkeley Square, Mayfair, London W1J 5AW · Smart Elegant Dress Code · Valet parking available on arrival.
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 no-print">
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print or Save Pass</span>
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
