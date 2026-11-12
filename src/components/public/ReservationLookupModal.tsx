import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { restaurantStore } from '../../store/restaurantStore';
import { Reservation } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Search, Calendar, Clock, Users, MapPin, AlertCircle, XCircle, CheckCircle2 } from 'lucide-react';

interface ReservationLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReservationLookupModal: React.FC<ReservationLookupModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [foundReservation, setFoundReservation] = useState<Reservation | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setCancelSuccess(false);
    const clean = query.trim().toUpperCase();

    if (!clean) {
      setErrorMessage('Please enter your reservation reference code or email address.');
      return;
    }

    // Check by reference code
    let res = restaurantStore.getReservationByReference(clean);

    // If not found, check by email
    if (!res) {
      const all = restaurantStore.getReservations();
      const match = all.find(r => r.customerEmail.toLowerCase() === query.trim().toLowerCase());
      if (match) res = match;
    }

    if (res) {
      setFoundReservation(res);
    } else {
      setFoundReservation(null);
      setErrorMessage(`No active reservation found for "${query}". Please check your confirmation or try your email.`);
    }
  };

  const handleCancelBooking = () => {
    if (!foundReservation) return;
    if (confirm('Are you sure you want to cancel this reservation? This action cannot be undone.')) {
      restaurantStore.updateReservationStatus(foundReservation.id, 'cancelled', 'Cancelled by guest via online lookup.');
      const updated = restaurantStore.getReservationById(foundReservation.id);
      setFoundReservation(updated || null);
      setCancelSuccess(true);
    }
  };

  const handleReset = () => {
    setQuery('');
    setFoundReservation(null);
    setErrorMessage('');
    setCancelSuccess(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        handleReset();
        onClose();
      }}
      title="Find Your Reservation"
      subtitle="View your booking details, assigned dining area, or cancel your table reservation."
      maxWidth="md"
    >
      <div className="space-y-6">
        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter reference e.g. TGT-84192 or email"
              className="w-full bg-neutral-950 border border-neutral-700 pl-9 pr-4 py-2.5 rounded-lg text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-medium text-sm rounded-lg transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        {errorMessage && (
          <div className="p-3 bg-red-950/40 border border-red-800/60 rounded-lg text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {cancelSuccess && (
          <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-lg text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Your reservation has been cancelled. We hope to welcome you another time.</span>
          </div>
        )}

        {/* Found Reservation Details */}
        {foundReservation && (
          <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono text-amber-400 font-semibold uppercase tracking-wider">
                  Reference: {foundReservation.reference}
                </span>
                <h4 className="text-lg font-semibold text-neutral-100 mt-0.5">
                  The Grand Table – Mayfair
                </h4>
              </div>
              <StatusBadge status={foundReservation.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-neutral-800">
              <div className="flex items-center gap-2 text-neutral-300">
                <Calendar className="w-4 h-4 text-amber-500" />
                <span>{foundReservation.date}</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-300">
                <Clock className="w-4 h-4 text-amber-500" />
                <span>{foundReservation.time}</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-300">
                <Users className="w-4 h-4 text-amber-500" />
                <span>{foundReservation.guestCount} Guests</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-300">
                <MapPin className="w-4 h-4 text-amber-500" />
                <span>Table {foundReservation.assignedTableNumber || 'Assigned on arrival'}</span>
              </div>
            </div>

            <div className="text-xs text-neutral-400 space-y-1 pt-2">
              <div>Guest: <span className="text-neutral-200 font-medium">{foundReservation.customerName}</span></div>
              <div>Contact: <span className="text-neutral-200 font-mono">{foundReservation.customerPhone}</span></div>
              {foundReservation.specialRequests && (
                <div>Requests: <span className="text-neutral-200 italic">"{foundReservation.specialRequests}"</span></div>
              )}
            </div>

            {foundReservation.hasPreOrder && (
              <div className="p-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs">
                <div className="font-semibold text-neutral-200 flex items-center justify-between">
                  <span>Pre-Ordered Dishes Included</span>
                  <span className="text-amber-400 font-mono">£{foundReservation.preOrderTotal}</span>
                </div>
                <p className="text-[11px] text-neutral-400 mt-1">
                  Your kitchen order is scheduled to be prepared upon seating.
                </p>
              </div>
            )}

            {/* Cancel Action */}
            {foundReservation.status !== 'cancelled' && foundReservation.status !== 'completed' && (
              <div className="pt-3 border-t border-neutral-800 flex justify-end">
                <button
                  onClick={handleCancelBooking}
                  className="px-3 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancel Reservation</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
