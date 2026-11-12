import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { AppNotification } from '../../types';
import { 
  Bell, 
  Check, 
  CalendarCheck, 
  AlertCircle, 
  XCircle, 
  ChefHat, 
  Armchair, 
  Sparkles,
  CheckCheck
} from 'lucide-react';

export const NotificationCenter: React.FC = () => {
  const notifications = restaurantStore.getNotifications();
  const [filterType, setFilterType] = useState<string>('all');

  const filteredNotifs = notifications.filter(n => {
    if (filterType !== 'all' && n.type !== filterType) return false;
    return true;
  });

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'reservation_new':
        return <CalendarCheck className="w-4 h-4 text-emerald-400" />;
      case 'reservation_cancelled':
        return <XCircle className="w-4 h-4 text-rose-400" />;
      case 'order_ready':
        return <ChefHat className="w-4 h-4 text-amber-400" />;
      case 'guest_checked_in':
        return <Sparkles className="w-4 h-4 text-sky-400" />;
      case 'table_alert':
        return <Armchair className="w-4 h-4 text-violet-400" />;
      default:
        return <Bell className="w-4 h-4 text-neutral-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Real-Time Operational Alerts
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Notifications Center
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Live stream of new bookings, guest check-ins, kitchen pre-orders ready for service, and table turnover alerts.
          </p>
        </div>

        <button
          onClick={() => restaurantStore.markAllNotificationsRead()}
          className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <CheckCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>Mark All As Read</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto p-1 bg-neutral-900 border border-neutral-800 rounded-xl text-xs">
        {[
          { id: 'all', label: `All Alerts (${notifications.length})` },
          { id: 'reservation_new', label: 'New Bookings' },
          { id: 'order_ready', label: 'Kitchen Pre-Orders' },
          { id: 'guest_checked_in', label: 'Guest Check-Ins' },
          { id: 'reservation_cancelled', label: 'Cancellations' },
          { id: 'table_alert', label: 'Table Turnover' }
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilterType(f.id)}
            className={`px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filterType === f.id
                ? 'bg-amber-400 text-neutral-950 font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifs.map(notif => (
          <div
            key={notif.id}
            onClick={() => restaurantStore.markNotificationRead(notif.id)}
            className={`p-4 rounded-xl border transition-all flex items-start gap-4 cursor-pointer ${
              notif.read
                ? 'bg-neutral-900/40 border-neutral-800/80 text-neutral-400'
                : 'bg-neutral-900 border-amber-500/30 text-neutral-100 shadow-lg'
            }`}
          >
            <div className="p-2 rounded-lg bg-neutral-950 border border-neutral-800 shrink-0">
              {getIcon(notif.type)}
            </div>

            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-neutral-100">{notif.title}</h3>
                <span className="font-mono text-[10px] text-neutral-500">
                  {notif.timestamp.slice(11, 16)} GMT
                </span>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                {notif.message}
              </p>
            </div>

            {!notif.read && (
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-2" />
            )}
          </div>
        ))}

        {filteredNotifs.length === 0 && (
          <div className="p-12 text-center text-xs text-neutral-400 rounded-2xl bg-neutral-900/40 border border-neutral-800">
            No notifications found for this filter category.
          </div>
        )}
      </div>

    </div>
  );
};
