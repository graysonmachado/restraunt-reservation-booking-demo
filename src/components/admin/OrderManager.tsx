import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { MealOrder, OrderPreparationStatus } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { 
  UtensilsCrossed, 
  Clock, 
  CheckCircle2, 
  ChefHat, 
  Sparkles, 
  Search,
  Filter,
  Check,
  ArrowRight
} from 'lucide-react';

export const OrderManager: React.FC = () => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const orders = restaurantStore.getMealOrders();

  const filteredOrders = orders.filter(o => {
    if (filterStatus !== 'all' && o.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.reservationId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAdvanceStatus = (orderId: string, current: OrderPreparationStatus) => {
    let next: OrderPreparationStatus = 'accepted';
    if (current === 'pending') next = 'accepted';
    else if (current === 'accepted') next = 'preparing';
    else if (current === 'preparing') next = 'ready';
    else if (current === 'ready') next = 'served';

    restaurantStore.updateOrderStatus(orderId, next);
  };

  // Preparation status counters
  const counts = {
    pending: orders.filter(o => o.status === 'pending').length,
    accepted: orders.filter(o => o.status === 'accepted').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    ready: orders.filter(o => o.status === 'ready').length,
    served: orders.filter(o => o.status === 'served').length
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Kitchen & Expediter Control
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Meal Pre-Order Management
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Monitor and advance culinary orders submitted in advance by table guests.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-xs font-mono text-amber-300">
            <ChefHat className="w-4 h-4 text-amber-400" />
            <span>Kitchen Pass Active</span>
          </div>
        </div>
      </div>

      {/* Preparation Status Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          onClick={() => setFilterStatus('pending')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            filterStatus === 'pending' ? 'bg-amber-950/40 border-amber-500' : 'bg-neutral-900/60 border-neutral-800'
          }`}
        >
          <span className="text-neutral-500 text-xs block">Order Pending</span>
          <span className="font-mono text-amber-400 font-bold text-lg">{counts.pending}</span>
        </button>

        <button
          onClick={() => setFilterStatus('accepted')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            filterStatus === 'accepted' ? 'bg-blue-950/40 border-blue-500' : 'bg-neutral-900/60 border-neutral-800'
          }`}
        >
          <span className="text-neutral-500 text-xs block">Queued</span>
          <span className="font-mono text-blue-400 font-bold text-lg">{counts.accepted}</span>
        </button>

        <button
          onClick={() => setFilterStatus('preparing')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            filterStatus === 'preparing' ? 'bg-orange-950/40 border-orange-500' : 'bg-neutral-900/60 border-neutral-800'
          }`}
        >
          <span className="text-neutral-500 text-xs block">At Fire / Plating</span>
          <span className="font-mono text-orange-400 font-bold text-lg">{counts.preparing}</span>
        </button>

        <button
          onClick={() => setFilterStatus('ready')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            filterStatus === 'ready' ? 'bg-emerald-950/40 border-emerald-500' : 'bg-neutral-900/60 border-neutral-800'
          }`}
        >
          <span className="text-neutral-500 text-xs block">Ready to Serve</span>
          <span className="font-mono text-emerald-400 font-bold text-lg">{counts.ready}</span>
        </button>

        <button
          onClick={() => setFilterStatus('served')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            filterStatus === 'served' ? 'bg-neutral-800 border-neutral-600' : 'bg-neutral-900/60 border-neutral-800'
          }`}
        >
          <span className="text-neutral-500 text-xs block">Served</span>
          <span className="font-mono text-neutral-300 font-bold text-lg">{counts.served}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer or order #..."
            className="w-full bg-neutral-950 border border-neutral-700 pl-8 pr-3 py-1.5 rounded-lg text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'pending', 'accepted', 'preparing', 'ready', 'served'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors cursor-pointer ${
                filterStatus === st 
                  ? 'bg-amber-400 text-neutral-950 font-semibold' 
                  : 'bg-neutral-950 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {st === 'all' ? 'All Kitchen Tickets' : st}
            </button>
          ))}
        </div>
      </div>

      {/* KITCHEN TICKETS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredOrders.map(order => (
          <div
            key={order.id}
            className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between space-y-4 shadow-lg hover:border-neutral-700 transition-all"
          >
            {/* Ticket Header */}
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">
                    Ticket #{order.id}
                  </span>
                  <h3 className="text-base font-semibold text-neutral-100 mt-0.5">
                    {order.customerName}
                  </h3>
                </div>
                <StatusBadge status={order.status} type="order" size="sm" />
              </div>

              <div className="flex items-center gap-3 text-xs text-neutral-400 font-mono mt-2 pt-2 border-t border-neutral-800">
                <span>Table: <strong className="text-neutral-200">{order.tableNumber || 'Host Seat'}</strong></span>
                <span>·</span>
                <span>Value: <strong className="text-amber-400">£{order.totalAmount}</strong></span>
              </div>
            </div>

            {/* Food Items Ordered */}
            <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs">
              <span className="text-[10px] uppercase font-semibold text-neutral-400 block tracking-wider">
                Kitchen Items ({order.items.reduce((s, i) => s + i.quantity, 0)} Covers):
              </span>
              <div className="space-y-1.5 divide-y divide-neutral-900">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-start pt-1.5 first:pt-0">
                    <div className="space-y-0.5">
                      <span className="font-medium text-neutral-200">
                        {it.quantity}x {it.name}
                      </span>
                      {it.notes && (
                        <span className="text-[10px] text-amber-400 italic block">
                          Note: {it.notes}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-neutral-400 text-[11px] shrink-0">
                      £{it.price * it.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            {order.specialInstructions && (
              <p className="text-[11px] text-neutral-400 italic bg-neutral-950/60 p-2 rounded border border-neutral-800">
                "{order.specialInstructions}"
              </p>
            )}

            {/* Action Advance Workflow */}
            <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
              <span className="text-[10px] text-neutral-500 font-mono">
                Updated {order.updatedAt.slice(11, 16)}
              </span>

              {order.status !== 'served' && order.status !== 'cancelled' && (
                <button
                  onClick={() => handleAdvanceStatus(order.id, order.status)}
                  className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {order.status === 'pending' && 'Accept to Kitchen'}
                    {order.status === 'accepted' && 'Start Preparation'}
                    {order.status === 'preparing' && 'Mark Ready'}
                    {order.status === 'ready' && 'Mark Served'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="p-12 text-center text-xs text-neutral-400 rounded-2xl bg-neutral-900/40 border border-neutral-800">
          No meal pre-orders found for the selected status.
        </div>
      )}

    </div>
  );
};
