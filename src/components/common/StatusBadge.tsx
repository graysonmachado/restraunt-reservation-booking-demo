import React from 'react';
import { ReservationStatus, TableStatus, OrderPreparationStatus } from '../../types';

interface StatusBadgeProps {
  status: ReservationStatus | TableStatus | OrderPreparationStatus | string;
  type?: 'reservation' | 'table' | 'order';
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'reservation', size = 'md' }) => {
  let label = status.replace('_', ' ');
  let colorClasses = 'text-neutral-400 border-neutral-700 bg-neutral-800/40';

  if (type === 'reservation') {
    switch (status as ReservationStatus) {
      case 'confirmed':
        label = 'Confirmed';
        colorClasses = 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20';
        break;
      case 'pending':
        label = 'Pending Approval';
        colorClasses = 'text-amber-400 border-amber-500/30 bg-amber-950/20';
        break;
      case 'checked_in':
        label = 'Checked In';
        colorClasses = 'text-sky-400 border-sky-500/30 bg-sky-950/20';
        break;
      case 'completed':
        label = 'Completed';
        colorClasses = 'text-neutral-300 border-neutral-700 bg-neutral-800/50';
        break;
      case 'cancelled':
        label = 'Cancelled';
        colorClasses = 'text-rose-400 border-rose-500/30 bg-rose-950/20';
        break;
      case 'rejected':
        label = 'Declined';
        colorClasses = 'text-red-400 border-red-500/30 bg-red-950/20';
        break;
      case 'no_show':
        label = 'No Show';
        colorClasses = 'text-orange-400 border-orange-500/30 bg-orange-950/20';
        break;
    }
  } else if (type === 'table') {
    switch (status as TableStatus) {
      case 'available':
        label = 'Available';
        colorClasses = 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20';
        break;
      case 'reserved':
        label = 'Reserved';
        colorClasses = 'text-amber-400 border-amber-500/30 bg-amber-950/20';
        break;
      case 'occupied':
        label = 'Occupied';
        colorClasses = 'text-sky-400 border-sky-500/30 bg-sky-950/20';
        break;
      case 'cleaning':
        label = 'Cleaning';
        colorClasses = 'text-violet-400 border-violet-500/30 bg-violet-950/20';
        break;
      case 'unavailable':
        label = 'Out of Service';
        colorClasses = 'text-neutral-500 border-neutral-800 bg-neutral-900';
        break;
    }
  } else if (type === 'order') {
    switch (status as OrderPreparationStatus) {
      case 'pending':
        label = 'Order Pending';
        colorClasses = 'text-amber-400 border-amber-500/30 bg-amber-950/20';
        break;
      case 'accepted':
        label = 'Kitchen Queued';
        colorClasses = 'text-blue-400 border-blue-500/30 bg-blue-950/20';
        break;
      case 'preparing':
        label = 'Preparing';
        colorClasses = 'text-orange-400 border-orange-500/30 bg-orange-950/20';
        break;
      case 'ready':
        label = 'Ready to Serve';
        colorClasses = 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20';
        break;
      case 'served':
        label = 'Served';
        colorClasses = 'text-neutral-300 border-neutral-700 bg-neutral-800/50';
        break;
      case 'cancelled':
        label = 'Order Cancelled';
        colorClasses = 'text-rose-400 border-rose-500/30 bg-rose-950/20';
        break;
    }
  }

  const px = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-md border ${colorClasses} ${px} whitespace-nowrap`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80 shrink-0" />
      <span>{label}</span>
    </span>
  );
};
