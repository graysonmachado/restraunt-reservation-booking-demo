import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { Customer, Reservation } from '../../types';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { 
  Users, 
  Search, 
  Star, 
  Calendar, 
  Clock, 
  MapPin, 
  DollarSign, 
  UserCheck, 
  Utensils, 
  Edit3,
  Phone,
  Mail
} from 'lucide-react';

export const CustomerManager: React.FC = () => {
  const customers = restaurantStore.getCustomers();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [vipFilter, setVipFilter] = useState<'all' | 'vip' | 'regular'>('all');

  const filteredCustomers = customers.filter(c => {
    if (vipFilter === 'vip' && !c.isVIP) return false;
    if (vipFilter === 'regular' && c.isVIP) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    }
    return true;
  });

  const handleOpenCustomer = (c: Customer) => {
    setSelectedCustomer(c);
    setIsDrawerOpen(true);
  };

  const customerHistory = selectedCustomer
    ? restaurantStore.getCustomerHistory(selectedCustomer.email)
    : [];

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Guest Relations & CRM
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Customer Directory
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Dine-in patron history, lifetime recorded spend, dining preferences, and VIP patron tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-neutral-400 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg">
            {customers.length} Profiles Indexed
          </span>
        </div>
      </div>

      {/* Search & VIP Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patron by name, email, or telephone..."
            className="w-full bg-neutral-950 border border-neutral-700 pl-9 pr-3 py-1.5 rounded-lg text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto text-xs">
          <button
            onClick={() => setVipFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              vipFilter === 'all' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
            }`}
          >
            All Guests ({customers.length})
          </button>
          <button
            onClick={() => setVipFilter('vip')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1 ${
              vipFilter === 'vip' ? 'bg-amber-400 text-neutral-950 font-bold' : 'text-neutral-400'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>VIP Patrons ({customers.filter(c => c.isVIP).length})</span>
          </button>
          <button
            onClick={() => setVipFilter('regular')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              vipFilter === 'regular' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
            }`}
          >
            Regular Guests
          </button>
        </div>
      </div>

      {/* Customer CRM Table */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="text-[11px] uppercase tracking-wider text-neutral-400 bg-neutral-950/80 border-b border-neutral-800">
            <tr>
              <th className="py-3 px-4 font-semibold">Customer</th>
              <th className="py-3 px-4 font-semibold">Contact Info</th>
              <th className="py-3 px-4 font-semibold text-center">Visits</th>
              <th className="py-3 px-4 font-semibold text-center">Completed</th>
              <th className="py-3 px-4 font-semibold">Lifetime Spend</th>
              <th className="py-3 px-4 font-semibold">Last Visit</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800/60">
            {filteredCustomers.map(cust => (
              <tr 
                key={cust.id} 
                onClick={() => handleOpenCustomer(cust)}
                className="hover:bg-neutral-800/40 transition-colors cursor-pointer"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center text-xs shrink-0 font-mono">
                      {cust.name.charAt(0)}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-100 block">{cust.name}</span>
                      {cust.favoriteTableNumber && (
                        <span className="text-[10px] text-neutral-500 font-mono">
                          Prefers Table {cust.favoriteTableNumber}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-neutral-400 font-mono text-[11px]">
                  <div>{cust.email}</div>
                  <div className="text-neutral-500">{cust.phone}</div>
                </td>
                <td className="py-3 px-4 text-center font-mono font-semibold text-neutral-200">
                  {cust.totalReservations}
                </td>
                <td className="py-3 px-4 text-center font-mono text-emerald-400">
                  {cust.completedReservations}
                </td>
                <td className="py-3 px-4 font-mono font-bold text-amber-400">
                  £{cust.totalSpending.toLocaleString()}
                </td>
                <td className="py-3 px-4 font-mono text-neutral-400">
                  {cust.lastVisitDate || '—'}
                </td>
                <td className="py-3 px-4">
                  {cust.isVIP ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-500/30">
                      <Star className="w-3 h-3 fill-amber-300" />
                      <span>VIP Patron</span>
                    </span>
                  ) : (
                    <span className="text-neutral-500 text-[11px]">Standard Guest</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenCustomer(cust);
                    }}
                    className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs rounded transition-colors"
                  >
                    View History
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredCustomers.length === 0 && (
          <div className="p-12 text-center text-xs text-neutral-400">
            No customers found matching your search.
          </div>
        )}
      </div>

      {/* CUSTOMER DOSSIER & HISTORY MODAL */}
      {selectedCustomer && (
        <Modal
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          title={`Guest Profile: ${selectedCustomer.name}`}
          subtitle={`Patron record since ${selectedCustomer.createdAt.slice(0, 10)}`}
          maxWidth="xl"
        >
          <div className="space-y-6">
            
            {/* Top Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-neutral-950 border border-neutral-800 text-xs">
              <div>
                <span className="text-neutral-500 block">Lifetime Bookings</span>
                <span className="font-mono text-lg font-bold text-neutral-100">{selectedCustomer.totalReservations}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Completed</span>
                <span className="font-mono text-lg font-bold text-emerald-400">{selectedCustomer.completedReservations}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Recorded Spending</span>
                <span className="font-mono text-lg font-bold text-amber-400">£{selectedCustomer.totalSpending.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Status</span>
                <span className="font-mono text-xs font-bold text-amber-300 uppercase block mt-1">
                  {selectedCustomer.isVIP ? '★ VIP Patron' : 'Regular Guest'}
                </span>
              </div>
            </div>

            {/* Contact & Dietary */}
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <span className="text-neutral-400">Email:</span>
                <span className="font-mono text-neutral-200">{selectedCustomer.email}</span>
              </div>
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <span className="text-neutral-400">Telephone:</span>
                <span className="font-mono text-neutral-200">{selectedCustomer.phone}</span>
              </div>

              {selectedCustomer.dietaryPreferences && selectedCustomer.dietaryPreferences.length > 0 && (
                <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                  <span className="text-neutral-400 block mb-1 font-semibold">Special Dietary Advisories:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCustomer.dietaryPreferences.map((d, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-200 text-[11px]">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedCustomer.notes && (
                <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                  <span className="text-neutral-400 block mb-1 font-semibold">Sommelier & Host Notes:</span>
                  <p className="text-neutral-300 leading-relaxed italic">{selectedCustomer.notes}</p>
                </div>
              )}
            </div>

            {/* Timeline of Bookings */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Reservation History Timeline ({customerHistory.length})
              </h4>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {customerHistory.map(res => (
                  <div
                    key={res.id}
                    className="p-3 rounded-lg bg-neutral-950 border border-neutral-800/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-amber-400">{res.reference}</span>
                        <span className="text-neutral-400 font-mono">{res.date} at {res.time}</span>
                      </div>
                      <span className="text-[11px] text-neutral-500">
                        {res.guestCount} Guests · Table {res.assignedTableNumber || 'Host Seat'}
                      </span>
                    </div>

                    <StatusBadge status={res.status} size="sm" />
                  </div>
                ))}

                {customerHistory.length === 0 && (
                  <p className="text-xs text-neutral-500">No prior reservation records found.</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex justify-end">
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>

          </div>
        </Modal>
      )}

    </div>
  );
};
