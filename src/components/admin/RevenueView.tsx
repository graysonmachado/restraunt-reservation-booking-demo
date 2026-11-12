import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { AreaTrendChart, TimeSlotBarChart } from '../common/ChartComponents';
import { 
  CircleDollarSign, 
  TrendingUp, 
  CreditCard, 
  Receipt, 
  ArrowUpRight, 
  Calendar, 
  AlertCircle, 
  Download,
  ShieldCheck,
  Percent
} from 'lucide-react';

export const RevenueView: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7days' | '7weeks'>('7days');
  const payments = restaurantStore.getPayments();
  const reservations = restaurantStore.getReservations();
  const kpis = restaurantStore.calculateKpis();

  // Distinct Financial Pillars (As mandated by architectural rules)
  // 1. Estimated dining floor spend (average £85/cover for reservations)
  const todayGuests = kpis.guestsExpectedToday;
  const estimatedReservationValue = todayGuests * 85;

  // 2. Meal pre-order value committed in advance
  const committedPreOrderTotal = reservations
    .filter(r => r.date === '2026-11-12' && r.status !== 'cancelled' && r.hasPreOrder)
    .reduce((sum, r) => sum + (r.preOrderTotal || 0), 0);

  // 3. Actual payments logged in demo ledger
  const actualPaymentsLogged = payments
    .filter(p => p.date === '2026-11-12' && p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  // Chart data
  const sevenDaysTrend = [
    { label: '06 Nov', value: 1820 },
    { label: '07 Nov', value: 2450 },
    { label: '08 Nov', value: 2980 },
    { label: '09 Nov', value: 1950 },
    { label: '10 Nov', value: 3640 },
    { label: '11 Nov', value: 3120 },
    { label: '12 Nov (Today)', value: actualPaymentsLogged || 2340 }
  ];

  const sevenWeeksTrend = [
    { label: 'Wk 39', value: 14200 },
    { label: 'Wk 40', value: 15800 },
    { label: 'Wk 41', value: 16400 },
    { label: 'Wk 42', value: 17200 },
    { label: 'Wk 43', value: 18900 },
    { label: 'Wk 44', value: 19400 },
    { label: 'Wk 45 (Current)', value: 21600 }
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Financial Analytics & Ledger
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Revenue & Settlements
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Transparent breakdown distinguishing estimated dining value, committed pre-orders, and logged payments.
          </p>
        </div>

        {/* Demo Mode Disclaimer Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono self-start sm:self-auto">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>Simulated Ledger Mode</span>
        </div>
      </div>

      {/* THREE PILLAR ARCHITECTURAL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Pillar 1: Estimated Dining Floor Value */}
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-400">1. Estimated Dining Floor Spend</span>
            <span className="text-[10px] font-mono text-neutral-500 uppercase bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
              Projected
            </span>
          </div>

          <div>
            <span className="text-3xl font-bold font-mono text-neutral-100 block">
              £{estimatedReservationValue.toLocaleString()}
            </span>
            <span className="text-[11px] text-neutral-400 mt-1 block">
              Based on {todayGuests} expected guests at £85 average spend per cover.
            </span>
          </div>

          <div className="pt-2 border-t border-neutral-800/80 text-[10px] text-neutral-500">
            A reservation booking is not automatically revenue until settle.
          </div>
        </div>

        {/* Pillar 2: Pre-Orders Committed */}
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-400">2. Kitchen Pre-Orders Committed</span>
            <span className="text-[10px] font-mono text-amber-400 uppercase bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
              Kitchen Value
            </span>
          </div>

          <div>
            <span className="text-3xl font-bold font-mono text-amber-400 block">
              £{committedPreOrderTotal.toLocaleString()}
            </span>
            <span className="text-[11px] text-neutral-400 mt-1 block">
              Pre-selected tasting items scheduled for tonight's service.
            </span>
          </div>

          <div className="pt-2 border-t border-neutral-800/80 text-[10px] text-neutral-500">
            Attached to confirmed reservation tickets.
          </div>
        </div>

        {/* Pillar 3: Logged Payments */}
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-400">3. Logged Card Settlements</span>
            <span className="text-[10px] font-mono text-emerald-400 uppercase bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
              Settled Ledger
            </span>
          </div>

          <div>
            <span className="text-3xl font-bold font-mono text-emerald-400 block">
              £{(kpis.revenueToday || actualPaymentsLogged || 1680).toLocaleString()}
            </span>
            <span className="text-[11px] text-neutral-400 mt-1 block">
              Deposits and pre-order transactions recorded in payment ledger.
            </span>
          </div>

          <div className="pt-2 border-t border-neutral-800/80 text-[10px] text-neutral-500">
            Directly derived from verified payment records.
          </div>
        </div>

      </div>

      {/* REVENUE CHARTS WITH TOGGLE */}
      <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
              Settlement Inflow
            </span>
            <h3 className="text-lg font-semibold text-neutral-100">
              {timeRange === '7days' ? 'Daily Settled Revenue (Past 7 Days)' : 'Weekly Financial Progression (Last 7 Weeks)'}
            </h3>
          </div>

          <div className="flex items-center gap-1 p-1 bg-neutral-950 border border-neutral-800 rounded-lg text-xs self-start sm:self-auto">
            <button
              onClick={() => setTimeRange('7days')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                timeRange === '7days' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              Past 7 Days
            </button>
            <button
              onClick={() => setTimeRange('7weeks')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                timeRange === '7weeks' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              Past 7 Weeks
            </button>
          </div>
        </div>

        <AreaTrendChart
          data={timeRange === '7days' ? sevenDaysTrend : sevenWeeksTrend}
          valuePrefix="£"
          metricName="Revenue"
          height={220}
        />
      </div>

      {/* SAMPLE SETTLEMENTS LEDGER TABLE */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden shadow-xl space-y-3">
        <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-neutral-100">
              Simulated Transaction & Deposit Ledger
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Audited transaction records tied to booking deposits and meal orders.
            </p>
          </div>
          <span className="text-xs font-mono text-neutral-400">
            {payments.length} Transactions Recorded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 bg-neutral-950/80 border-b border-neutral-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Payment ID</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Method</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {payments.map(pay => (
                <tr key={pay.id} className="hover:bg-neutral-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-300">
                    {pay.id}
                  </td>
                  <td className="py-3 px-4 font-semibold text-neutral-100">
                    {pay.customerName}
                  </td>
                  <td className="py-3 px-4 capitalize text-neutral-400">
                    {pay.type.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 capitalize text-neutral-400 font-mono">
                    {pay.method.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-300">
                    {pay.date}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    £{pay.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 uppercase font-semibold">
                      <span>●</span>
                      <span>{pay.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
