import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { navigate } from '../../router';
import { 
  Search, 
  Bell, 
  RotateCcw, 
  ExternalLink, 
  Calendar, 
  Check, 
  Clock, 
  AlertCircle,
  X
} from 'lucide-react';

interface AdminNavbarProps {
  onSearchSelect?: (reservationId: string) => void;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({ onSearchSelect }) => {
  const restaurant = restaurantStore.getRestaurant();
  const notifications = restaurantStore.getNotifications();
  const reservations = restaurantStore.getReservations();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const searchResults = searchQuery.trim()
    ? reservations.filter(r => 
        r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.customerEmail.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleResetData = () => {
    if (confirm('Reset all demo data back to pristine seed state? This restores sample reservations, tables, orders, and customer records.')) {
      restaurantStore.resetToSeedData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3000);
    }
  };

  return (
    <header className="h-16 bg-neutral-950 border-b border-neutral-800/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      
      {/* Left: Restaurant Name & Date */}
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-neutral-100">
              {restaurant.name}
            </span>
            <span className="text-[10px] font-mono text-neutral-500 bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-800">
              Mayfair
            </span>
          </div>
          <div className="text-[11px] text-neutral-400 font-mono hidden sm:block">
            Operations Day: Thursday, 12 Nov 2026
          </div>
        </div>
      </div>

      {/* Center: Global Search */}
      <div className="relative flex-1 max-w-md hidden md:block">
        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-neutral-500" />
        <input
          type="text"
          value={searchQuery}
          onFocus={() => setShowSearchResults(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setShowSearchResults(true);
          }}
          placeholder="Search reservations by guest, email, or reference code..."
          className="w-full bg-neutral-900 border border-neutral-800 pl-8 pr-4 py-1.5 rounded-lg text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500 transition-colors"
        />

        {showSearchResults && searchResults.length > 0 && (
          <div className="absolute top-10 left-0 right-0 bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl p-2 z-50 space-y-1">
            <div className="text-[10px] font-semibold text-neutral-500 uppercase px-2 py-1">
              Matching Reservations
            </div>
            {searchResults.map(res => (
              <button
                key={res.id}
                onClick={() => {
                  setShowSearchResults(false);
                  setSearchQuery('');
                  navigate(`/admin/reservations?id=${res.id}`);
                  onSearchSelect?.(res.id);
                }}
                className="w-full text-left p-2 rounded-lg hover:bg-neutral-800 flex items-center justify-between text-xs transition-colors cursor-pointer"
              >
                <div>
                  <span className="font-semibold text-neutral-200 block">{res.customerName}</span>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {res.date} at {res.time} · Table {res.assignedTableNumber || 'None'}
                  </span>
                </div>
                <span className="font-mono text-amber-400 text-[11px]">{res.reference}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Actions: Notifications, Reset Demo Data, Website Link */}
      <div className="flex items-center gap-3">
        
        {/* Reset Demo Data Button */}
        <button
          onClick={handleResetData}
          className="px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-lg text-[11px] font-medium text-amber-400 flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Restore original seed demonstration dataset"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Reset Demo Data</span>
        </button>

        {resetSuccess && (
          <span className="text-[11px] font-mono text-emerald-400 animate-pulse">
            ✓ Reset
          </span>
        )}

        {/* Notifications Popover Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="p-2 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900 rounded-lg transition-colors relative cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 top-12 w-80 bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl p-3 z-50 space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                <span className="text-xs font-semibold text-neutral-200">
                  Operations Notifications ({unreadCount} unread)
                </span>
                <button
                  onClick={() => restaurantStore.markAllNotificationsRead()}
                  className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {notifications.slice(0, 5).map(n => (
                  <div
                    key={n.id}
                    onClick={() => restaurantStore.markNotificationRead(n.id)}
                    className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      n.read ? 'bg-neutral-950/50 text-neutral-400' : 'bg-neutral-800/80 text-neutral-200 font-medium'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-neutral-100">{n.title}</div>
                    <div className="text-[10px] text-neutral-400 mt-0.5">{n.message}</div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-neutral-800 text-center">
                <button
                  onClick={() => {
                    setShowNotifMenu(false);
                    navigate('/admin/notifications');
                  }}
                  className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                >
                  View All Notifications Center →
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

    </header>
  );
};
