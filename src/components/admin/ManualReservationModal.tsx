import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { navigate } from '../../router';
import { Table, DiningAreaType } from '../../types';
import { 
  PlusCircle, 
  Calendar, 
  Clock, 
  Users, 
  Phone, 
  Mail, 
  User, 
  Check, 
  AlertCircle,
  FileText
} from 'lucide-react';

export const ManualReservationModal: React.FC = () => {
  const tables = restaurantStore.getTables().filter(t => t.isActive);
  const menuItems = restaurantStore.getMenuItems();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [date, setDate] = useState('2026-11-12');
  const [time, setTime] = useState('19:30');
  const [guestCount, setGuestCount] = useState(2);
  const [areaPreference, setAreaPreference] = useState<DiningAreaType | 'any'>('any');
  const [selectedTableId, setSelectedTableId] = useState('');
  const [source, setSource] = useState<'phone' | 'walk_in' | 'concierge' | 'vip_direct'>('phone');
  const [specialOccasion, setSpecialOccasion] = useState('none');
  const [specialRequests, setSpecialRequests] = useState('');
  const [internalNotes, setInternalNotes] = useState('');

  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [createdRef, setCreatedRef] = useState('');

  // Check available tables for the inputs
  const availableTables = restaurantStore.getAvailableTables(date, time, guestCount, areaPreference);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone) return;

    // Direct creation bypassing OTP
    const { reservation } = restaurantStore.createReservation({
      customerName,
      customerEmail: customerEmail || `${customerName.toLowerCase().replace(/\s+/g, '.')}@guest.local`,
      customerPhone,
      date,
      time,
      guestCount,
      assignedTableId: selectedTableId || undefined,
      areaPreference,
      specialOccasion: specialOccasion as any,
      specialRequests,
      source,
      internalNotes,
      autoConfirm: true,
      otpVerified: true
    });

    setCreatedRef(reservation.reference);
    setFeedbackSuccess(true);
  };

  const handleResetForm = () => {
    setCustomerName('');
    setCustomerEmail('');
    setCustomerPhone('');
    setSelectedTableId('');
    setSpecialRequests('');
    setInternalNotes('');
    setFeedbackSuccess(false);
    setCreatedRef('');
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Telephone & Walk-In Intake
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Manual Reservation Entry
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Book guests directly into live table inventory without requiring customer OTP verification.
          </p>
        </div>
      </div>

      {feedbackSuccess ? (
        <div className="p-8 rounded-2xl bg-neutral-900 border border-neutral-800 text-center space-y-4">
          <div className="w-12 h-12 bg-emerald-950 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-emerald-400">
            <Check className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-display font-medium text-neutral-100">
              Reservation Saved Successfully
            </h3>
            <p className="text-xs text-neutral-400 font-mono">
              Reference: <strong className="text-amber-400">{createdRef}</strong>
            </p>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              Table inventory, today's schedule, KPI cards, and customer CRM records have been updated immediately.
            </p>
          </div>

          <div className="pt-4 flex items-center justify-center gap-3">
            <button
              onClick={handleResetForm}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Add Another Reservation
            </button>
            <button
              onClick={() => navigate('/admin/reservations')}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              View In Reservations List
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6">
          
          {/* Guest Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">
              1. Guest Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-xs font-semibold text-neutral-300">
                  Guest Full Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-3 text-neutral-500" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sir Reginald Thornton"
                    className="w-full bg-neutral-950 border border-neutral-700 pl-8 pr-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-xs font-semibold text-neutral-300">
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-neutral-500" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+44 7700 900..."
                    className="w-full bg-neutral-950 border border-neutral-700 pl-8 pr-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-xs font-semibold text-neutral-300">
                  Email (Optional for Walk-In)
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-neutral-500" />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="guest@mail.com"
                    className="w-full bg-neutral-950 border border-neutral-700 pl-8 pr-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Booking Schedule & Table */}
          <div className="space-y-4 pt-4 border-t border-neutral-800">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">
              2. Schedule & Seating Allocation
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Time</label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="19:30"
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Guests</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Channel / Source</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as any)}
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="phone">Telephone Booking</option>
                  <option value="walk_in">Door Walk-In</option>
                  <option value="concierge">Hotel Concierge</option>
                  <option value="vip_direct">Direct VIP Cellar</option>
                </select>
              </div>
            </div>

            {/* Table Selection Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 flex items-center justify-between">
                <span>Assign Table</span>
                <span className="text-[11px] font-mono text-emerald-400">
                  {availableTables.length} Tables Available for slot
                </span>
              </label>
              <select
                value={selectedTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              >
                <option value="">Auto-assign best table upon arrival</option>
                {availableTables.map(tbl => (
                  <option key={tbl.id} value={tbl.id}>
                    Table {tbl.tableNumber} – {tbl.area.replace('_', ' ')} ({tbl.capacity} max covers)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes & Occasion */}
          <div className="space-y-4 pt-4 border-t border-neutral-800">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">
              3. Operational & Service Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Dining Occasion
                </label>
                <select
                  value={specialOccasion}
                  onChange={(e) => setSpecialOccasion(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="none">Standard Dinner</option>
                  <option value="birthday">Birthday Celebration</option>
                  <option value="anniversary">Anniversary</option>
                  <option value="business">Corporate / Business Dinner</option>
                  <option value="date_night">Romantic Dinner</option>
                  <option value="celebration">Special Occasion</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Guest Requests (Optional)
                </label>
                <input
                  type="text"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Quiet booth, extra ice bucket"
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-300">
                  Internal Staff Notes (For Waitstaff / Sommelier)
                </label>
                <textarea
                  rows={2}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="e.g. VIP client of Lord Sterling; table setup with bespoke menu cards"
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/reservations')}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-md shadow-amber-400/10"
            >
              <Check className="w-4 h-4" />
              <span>Confirm & Lock In Table</span>
            </button>
          </div>

        </form>
      )}

    </div>
  );
};
