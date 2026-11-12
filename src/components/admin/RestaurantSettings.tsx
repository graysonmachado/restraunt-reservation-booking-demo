import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { Restaurant } from '../../types';
import { 
  Store, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  ShieldCheck, 
  Check, 
  Save, 
  Sliders,
  DollarSign
} from 'lucide-react';

export const RestaurantSettings: React.FC = () => {
  const restaurant = restaurantStore.getRestaurant();

  // General profile state
  const [name, setName] = useState(restaurant.name);
  const [tagline, setTagline] = useState(restaurant.tagline);
  const [description, setDescription] = useState(restaurant.description);
  const [cuisine, setCuisine] = useState(restaurant.cuisine);
  const [dressCode, setDressCode] = useState(restaurant.dressCode);
  const [phone, setPhone] = useState(restaurant.contact.phone);
  const [email, setEmail] = useState(restaurant.contact.email);
  const [website, setWebsite] = useState(restaurant.contact.website);
  const [street, setStreet] = useState(restaurant.address.street);
  const [postalCode, setPostalCode] = useState(restaurant.address.postalCode);

  // Operational settings
  const [openTime, setOpenTime] = useState(restaurant.operatingHours.openTime);
  const [closeTime, setCloseTime] = useState(restaurant.operatingHours.closeTime);
  const [turnDuration, setTurnDuration] = useState(restaurant.settings.defaultTurnDurationMinutes);
  const [slotInterval, setSlotInterval] = useState(restaurant.settings.slotIntervalMinutes);
  const [maxPartySize, setMaxPartySize] = useState(restaurant.settings.maxPartySizeOnline);
  const [cancellationDeadline, setCancellationDeadline] = useState(restaurant.settings.cancellationDeadlineHours);
  const [autoConfirm, setAutoConfirm] = useState(restaurant.settings.autoConfirmOnlineBookings);
  const [requireDeposit, setRequireDeposit] = useState(restaurant.settings.requireDepositForLargeParties);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    restaurantStore.updateRestaurant({
      name,
      tagline,
      description,
      cuisine,
      dressCode,
      contact: {
        phone,
        email,
        website
      },
      address: {
        ...restaurant.address,
        street,
        postalCode
      },
      operatingHours: {
        ...restaurant.operatingHours,
        openTime,
        closeTime
      },
      settings: {
        ...restaurant.settings,
        defaultTurnDurationMinutes: Number(turnDuration),
        slotIntervalMinutes: Number(slotInterval),
        maxPartySizeOnline: Number(maxPartySize),
        cancellationDeadlineHours: Number(cancellationDeadline),
        autoConfirmOnlineBookings: autoConfirm,
        requireDepositForLargeParties: requireDeposit
      }
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Establishment Configuration
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Restaurant Profile & Operating Rules
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Configure public identity, operating hours, seating durations, and reservation policies.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-xs text-emerald-300 font-medium">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Settings Saved & Persisted</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Section 1: General Identity */}
        <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-200 border-b border-neutral-800 pb-3">
            <Store className="w-4 h-4 text-amber-400" />
            <span>General Restaurant Identity</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Restaurant Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Cuisine Style</label>
              <input
                type="text"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300">Tagline / Motto</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300">Detailed Hospitality Narrative</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300">Dress Code Guidelines</label>
              <input
                type="text"
                value={dressCode}
                onChange={(e) => setDressCode(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Address */}
        <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-200 border-b border-neutral-800 pb-3">
            <MapPin className="w-4 h-4 text-amber-400" />
            <span>Contact Details & Address</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300">Street Address</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Postal Code</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300">Reservations Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Operating Hours & Booking Rules */}
        <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-200 border-b border-neutral-800 pb-3">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Service Times & Reservation Policies</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Daily Open Time</label>
              <input
                type="text"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Daily Close Time</label>
              <input
                type="text"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Turn Duration (Minutes)</label>
              <input
                type="number"
                value={turnDuration}
                onChange={(e) => setTurnDuration(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Max Party Size Online</label>
              <input
                type="number"
                value={maxPartySize}
                onChange={(e) => setMaxPartySize(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Cancellation Deadline (Hours)</label>
              <input
                type="number"
                value={cancellationDeadline}
                onChange={(e) => setCancellationDeadline(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Slot Interval (Minutes)</label>
              <input
                type="number"
                value={slotInterval}
                onChange={(e) => setSlotInterval(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="pt-4 border-t border-neutral-800 space-y-3">
            <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg bg-neutral-950 border border-neutral-800/80">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-neutral-200 block">Automatic Online Booking Confirmation</span>
                <span className="text-[11px] text-neutral-400">Instantly confirm table requests without requiring manual manager review.</span>
              </div>
              <input
                type="checkbox"
                checked={autoConfirm}
                onChange={(e) => setAutoConfirm(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded focus:ring-amber-400"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg bg-neutral-950 border border-neutral-800/80">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-neutral-200 block">Simulate Pre-Order Deposits</span>
                <span className="text-[11px] text-neutral-400">Record virtual card transactions in revenue ledger for large private parties.</span>
              </div>
              <input
                type="checkbox"
                checked={requireDeposit}
                onChange={(e) => setRequireDeposit(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded focus:ring-amber-400"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-400/10"
          >
            <Save className="w-4 h-4" />
            <span>Save & Apply Restaurant Settings</span>
          </button>
        </div>

      </form>

    </div>
  );
};
