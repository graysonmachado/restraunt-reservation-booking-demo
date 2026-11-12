import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { navigate } from '../../router';
import { StatusBadge } from '../common/StatusBadge';
import { AreaTrendChart, TimeSlotBarChart, DonutDistributionChart, MiniSparkline } from '../common/ChartComponents';
import { 
  CalendarCheck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Users, 
  UserCheck, 
  Grid2X2, 
  Armchair, 
  CircleDollarSign, 
  TrendingUp, 
  Percent, 
  PlusCircle, 
  UtensilsCrossed, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter
} from 'lucide-react';

export const AdminOverview: React.FC = () => {
  const restaurant = restaurantStore.getRestaurant();
  const reservations = restaurantStore.getReservations();
  const tables = restaurantStore.getTables();
  const orders = restaurantStore.getMealOrders();
  const activityLogs = restaurantStore.getActivityLogs();

  const [dateFilter, setDateFilter] = useState<'today' | '7days'>('today');
  const [chartView, setChartView] = useState<'bookings' | 'revenue'>('bookings');

  // Real calculations from store
  const kpis = restaurantStore.calculateKpis();

  // Today's schedule sorted chronologically
  const todayReservations = reservations
    .filter(r => r.date === '2026-11-12')
    .sort((a, b) => a.time.localeCompare(b.time));

  // Past 7 days data for charts
  const sevenDayBookings = [
    { label: '06 Nov', value: 8 },
    { label: '07 Nov', value: 12 },
    { label: '08 Nov', value: 14 },
    { label: '09 Nov', value: 9 },
    { label: '10 Nov', value: 16 },
    { label: '11 Nov', value: 18 },
    { label: '12 Nov (Today)', value: todayReservations.length }
  ];

  const sevenDayRevenue = [
    { label: '06 Nov', value: 1420 },
    { label: '07 Nov', value: 2150 },
    { label: '08 Nov', value: 2480 },
    { label: '09 Nov', value: 1680 },
    { label: '10 Nov', value: 3120 },
    { label: '11 Nov', value: 2890 },
    { label: '12 Nov (Today)', value: kpis.revenueToday || 1680 }
  ];

  // Time slot distribution data
  const timeSlotCounts: Record<string, number> = {
    '12:00': 0, '12:30': 0, '13:00': 0, '13:30': 0,
    '18:00': 0, '18:30': 0, '19:00': 0, '19:30': 0, '20:00': 0, '20:30': 0
  };

  todayReservations.forEach(r => {
    if (timeSlotCounts[r.time] !== undefined) {
      timeSlotCounts[r.time] += 1;
    }
  });

  const slotBarData = Object.entries(timeSlotCounts).map(([slot, count]) => ({
    slot,
    count
  }));

  // Status donut data
  const statusDonutData = [
    { label: 'Confirmed', count: kpis.confirmedReservations, color: '#10B981' },
    { label: 'Checked In', count: kpis.guestsCurrentlyCheckedIn > 0 ? 3 : 0, color: '#0284C7' },
    { label: 'Pending Approval', count: kpis.pendingReservations, color: '#F59E0B' },
    { label: 'Completed', count: 2, color: '#737373' },
    { label: 'Cancelled', count: kpis.cancelledReservations, color: '#EF4444' }
  ];

  // 12 Real KPI Definitions
  const kpiCards = [
    {
      title: 'Total Bookings Today',
      value: kpis.totalReservationsToday,
      change: '+14% vs yesterday',
      isUp: true,
      icon: CalendarCheck,
      spark: [6, 8, 10, 7, 11, 10, kpis.totalReservationsToday]
    },
    {
      title: 'Pending Reservations',
      value: kpis.pendingReservations,
      change: 'Requires host action',
      isUp: false,
      color: 'text-amber-400',
      icon: Clock,
      spark: [3, 4, 2, 5, 3, 2, kpis.pendingReservations]
    },
    {
      title: 'Confirmed Bookings',
      value: kpis.confirmedReservations,
      change: '+18% vs avg Thursday',
      isUp: true,
      color: 'text-emerald-400',
      icon: CheckCircle2,
      spark: [4, 6, 8, 6, 9, 8, kpis.confirmedReservations]
    },
    {
      title: 'Cancelled Bookings',
      value: kpis.cancelledReservations,
      change: '-4% lower cancel rate',
      isUp: true,
      color: 'text-neutral-400',
      icon: XCircle,
      spark: [2, 1, 3, 2, 1, 2, kpis.cancelledReservations]
    },
    {
      title: 'Guests Expected Today',
      value: kpis.guestsExpectedToday,
      change: '+22 covers scheduled',
      isUp: true,
      icon: Users,
      spark: [18, 24, 30, 22, 34, 31, kpis.guestsExpectedToday]
    },
    {
      title: 'Guests Checked In',
      value: kpis.guestsCurrentlyCheckedIn,
      change: 'Seated at tables now',
      isUp: true,
      color: 'text-sky-400',
      icon: UserCheck,
      spark: [0, 2, 4, 3, 5, 6, kpis.guestsCurrentlyCheckedIn]
    },
    {
      title: 'Available Tables',
      value: kpis.availableTables,
      change: 'Across all 4 areas',
      isUp: true,
      color: 'text-emerald-400',
      icon: Grid2X2,
      spark: [18, 16, 14, 15, 12, 11, kpis.availableTables]
    },
    {
      title: 'Occupied Tables',
      value: kpis.occupiedTables,
      change: 'Live service active',
      isUp: true,
      color: 'text-sky-400',
      icon: Armchair,
      spark: [1, 2, 4, 3, 5, 5, kpis.occupiedTables]
    },
    {
      title: 'Revenue Today',
      value: `£${kpis.revenueToday.toLocaleString()}`,
      change: 'Pre-orders & deposits',
      isUp: true,
      color: 'text-amber-400',
      icon: CircleDollarSign,
      spark: [980, 1400, 1200, 1800, 1650, 1920, kpis.revenueToday || 1680]
    },
    {
      title: 'Revenue This Month',
      value: `£${kpis.revenueThisMonth.toLocaleString()}`,
      change: '+11.8% vs last month',
      isUp: true,
      color: 'text-amber-400',
      icon: TrendingUp,
      spark: [11000, 12400, 13100, 14200, 15300, 16100, kpis.revenueThisMonth]
    },
    {
      title: 'Average Party Size',
      value: `${kpis.averagePartySize} Guests`,
      change: 'Optimal floor density',
      isUp: true,
      icon: Users,
      spark: [2.6, 2.8, 2.9, 2.7, 3.1, 2.8, kpis.averagePartySize]
    },
    {
      title: 'Table Utilization Rate',
      value: `${kpis.tableUtilizationRate}%`,
      change: '+6.2% peak efficiency',
      isUp: true,
      color: 'text-amber-300',
      icon: Percent,
      spark: [48, 55, 62, 58, 70, 68, kpis.tableUtilizationRate]
    }
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      
      {/* Top Header & Quick Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Operational Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Welcome back, General Management
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time reservations, dining room utilization, and kitchen pre-order status for Thursday, 12 Nov 2026.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('/admin/add-reservation')}
            className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-400/10"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Reservation</span>
          </button>
          <button
            onClick={() => navigate('/admin/tables')}
            className="px-3 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Grid2X2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Floor Plan</span>
          </button>
          <button
            onClick={() => navigate('/admin/orders')}
            className="px-3 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
            <span>Kitchen Orders</span>
          </button>
        </div>
      </div>

      {/* 12 OPERATIONAL KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800/80 hover:border-neutral-700/80 transition-all flex flex-col justify-between space-y-2 group"
            >
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-[11px] font-medium truncate">{kpi.title}</span>
                <Icon className="w-3.5 h-3.5 text-neutral-500 group-hover:text-amber-400 transition-colors shrink-0" />
              </div>

              <div>
                <span className={`text-xl sm:text-2xl font-bold font-mono tracking-tight block ${kpi.color || 'text-neutral-100'}`}>
                  {kpi.value}
                </span>
                <span className="text-[10px] text-neutral-500 font-sans block truncate mt-0.5">
                  {kpi.change}
                </span>
              </div>

              <div className="pt-2 border-t border-neutral-800/60 flex items-center justify-between">
                <MiniSparkline data={kpi.spark} color={kpi.isUp ? '#10B981' : '#F59E0B'} />
                {kpi.isUp ? (
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 text-amber-500" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CHARTS ROW (Area Trend + Bar Chart + Status Distribution) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Area Chart (2 cols) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
                Historical & Live Performance
              </span>
              <h3 className="text-lg font-semibold text-neutral-100">
                {chartView === 'bookings' ? 'Daily Reservations Trend (Past 7 Days)' : 'Daily Revenue Overview (Past 7 Days)'}
              </h3>
            </div>

            {/* Toggle metric */}
            <div className="flex items-center gap-1 p-1 bg-neutral-950 border border-neutral-800 rounded-lg text-xs self-start sm:self-auto">
              <button
                onClick={() => setChartView('bookings')}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  chartView === 'bookings' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
                }`}
              >
                Bookings
              </button>
              <button
                onClick={() => setChartView('revenue')}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  chartView === 'revenue' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
                }`}
              >
                Revenue (£)
              </button>
            </div>
          </div>

          <AreaTrendChart
            data={chartView === 'bookings' ? sevenDayBookings : sevenDayRevenue}
            valuePrefix={chartView === 'revenue' ? '£' : ''}
            metricName={chartView === 'bookings' ? 'Covers' : 'Revenue'}
            height={220}
          />
        </div>

        {/* Status Distribution Donut */}
        <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 space-y-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
              Today's Composition
            </span>
            <h3 className="text-lg font-semibold text-neutral-100">
              Reservation Statuses
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Breakdown of today's {todayReservations.length} booked slots.
            </p>
          </div>

          <DonutDistributionChart items={statusDonutData} />

          <button
            onClick={() => navigate('/admin/reservations')}
            className="w-full py-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-medium rounded-lg transition-colors text-center cursor-pointer"
          >
            Manage Statuses in Reservations →
          </button>
        </div>

      </div>

      {/* SECOND ROW: TIME SLOTS & TODAY'S SCHEDULE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Time Slots Bar Chart */}
        <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 space-y-4">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
              Floor Density
            </span>
            <h3 className="text-lg font-semibold text-neutral-100">
              Covers by Time Slot Today
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Peak covers expected around 19:30 and 20:00 dinner services.
            </p>
          </div>

          <TimeSlotBarChart data={slotBarData} height={200} />
        </div>

        {/* Today's Chronological Schedule (2 cols) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
                Arrivals Run Sheet
              </span>
              <h3 className="text-lg font-semibold text-neutral-100">
                Today's Chronological Schedule
              </h3>
            </div>
            <button
              onClick={() => navigate('/admin/reservations?filter=today')}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              Full List ({todayReservations.length}) →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-neutral-500 border-b border-neutral-800">
                <tr>
                  <th className="pb-2.5 font-semibold">Time</th>
                  <th className="pb-2.5 font-semibold">Guest</th>
                  <th className="pb-2.5 font-semibold text-center">Party</th>
                  <th className="pb-2.5 font-semibold">Table</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {todayReservations.slice(0, 6).map(res => (
                  <tr key={res.id} className="hover:bg-neutral-800/30 transition-colors">
                    <td className="py-2.5 font-mono text-amber-400 font-semibold">{res.time}</td>
                    <td className="py-2.5">
                      <span className="font-semibold text-neutral-200 block">{res.customerName}</span>
                      <span className="text-[10px] text-neutral-500 font-mono">{res.reference}</span>
                    </td>
                    <td className="py-2.5 font-mono text-neutral-300 text-center">{res.guestCount}</td>
                    <td className="py-2.5">
                      <span className="font-mono text-neutral-200 font-medium">
                        {res.assignedTableNumber ? `T${res.assignedTableNumber}` : 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={res.status} size="sm" />
                    </td>
                    <td className="py-2.5 text-right">
                      {res.status === 'confirmed' && (
                        <button
                          onClick={() => restaurantStore.updateReservationStatus(res.id, 'checked_in')}
                          className="px-2.5 py-1 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 rounded font-medium text-[11px] transition-colors cursor-pointer"
                        >
                          Check In
                        </button>
                      )}
                      {res.status === 'checked_in' && (
                        <button
                          onClick={() => restaurantStore.updateReservationStatus(res.id, 'completed')}
                          className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded font-medium text-[11px] transition-colors cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                      {res.status === 'pending' && (
                        <button
                          onClick={() => restaurantStore.updateReservationStatus(res.id, 'confirmed')}
                          className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded font-medium text-[11px] transition-colors cursor-pointer"
                        >
                          Accept
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* THIRD ROW: ACTIVITY FEED & QUICK SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Activity Feed (2 cols) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
                Operational Audit Log
              </span>
              <h3 className="text-lg font-semibold text-neutral-100">
                Recent Restaurant Activity Feed
              </h3>
            </div>
            <span className="text-xs text-neutral-500 font-mono">Live Sync</span>
          </div>

          <div className="space-y-3">
            {activityLogs.slice(0, 5).map(act => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-neutral-950/70 border border-neutral-800/80 flex items-start justify-between gap-4 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-neutral-200">{act.action}</span>
                    <span className="text-[10px] font-mono text-neutral-500">by {act.actor}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">{act.details}</p>
                </div>
                <span className="font-mono text-[10px] text-neutral-500 shrink-0">
                  {act.timestamp.slice(11, 16)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Operations Actions List */}
        <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 space-y-4 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
              Host Shortcuts
            </span>
            <h3 className="text-lg font-semibold text-neutral-100">
              Quick Operations
            </h3>
            <p className="text-xs text-neutral-400">
              Instant management actions for front-of-house staff.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <button
              onClick={() => navigate('/admin/add-reservation')}
              className="w-full p-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-left text-neutral-200 font-medium transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>+ Take Phone / Walk-in Booking</span>
              <span className="font-mono text-amber-400 text-[11px]">Direct</span>
            </button>
            <button
              onClick={() => navigate('/admin/tables')}
              className="w-full p-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-left text-neutral-200 font-medium transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Manage Seating Floor Plan</span>
              <span className="font-mono text-amber-400 text-[11px]">24 Tables</span>
            </button>
            <button
              onClick={() => navigate('/admin/orders')}
              className="w-full p-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-left text-neutral-200 font-medium transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Review Kitchen Pre-Orders</span>
              <span className="font-mono text-amber-400 text-[11px]">{orders.length} Orders</span>
            </button>
            <button
              onClick={() => navigate('/admin/customers')}
              className="w-full p-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-left text-neutral-200 font-medium transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Guest CRM & Dining History</span>
              <span className="font-mono text-amber-400 text-[11px]">VIP Index</span>
            </button>
            <button
              onClick={() => navigate('/admin/reports')}
              className="w-full p-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-left text-neutral-200 font-medium transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Export Today's Run Sheet CSV</span>
              <span className="font-mono text-amber-400 text-[11px]">Reports</span>
            </button>
          </div>

          <div className="pt-2 text-[11px] text-neutral-500 text-center">
            The Grand Table Mayfair Operations · TableCraft v2.4
          </div>
        </div>

      </div>

    </div>
  );
};
