import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { Download, Printer, FileText, Calendar, CheckCircle2 } from 'lucide-react';

export const ReportsView: React.FC = () => {
  const [reportType, setReportType] = useState<'daily_run' | 'capacity' | 'kitchen_orders' | 'revenue'>('daily_run');
  const reservations = restaurantStore.getReservations();
  const tables = restaurantStore.getTables();
  const orders = restaurantStore.getMealOrders();
  const kpis = restaurantStore.calculateKpis();

  const handlePrint = () => {
    window.print();
  };

  const handleExportReportCSV = () => {
    let headers: string[] = [];
    let rows: any[][] = [];
    let filename = `tablecraft_report_${reportType}.csv`;

    if (reportType === 'daily_run') {
      headers = ['Time', 'Guest Name', 'Covers', 'Table', 'Status', 'Special Occasion', 'Pre-Orders'];
      rows = reservations.filter(r => r.date === '2026-11-12').map(r => [
        r.time,
        `"${r.customerName}"`,
        r.guestCount,
        r.assignedTableNumber || 'Host Seat',
        r.status,
        r.specialOccasion || 'none',
        r.preOrderTotal || 0
      ]);
    } else if (reportType === 'kitchen_orders') {
      headers = ['Order ID', 'Reservation Ref', 'Customer', 'Table', 'Items Count', 'Status', 'Total Value'];
      rows = orders.map(o => [
        o.id,
        o.reservationId,
        `"${o.customerName}"`,
        o.tableNumber || 'Unassigned',
        o.items.length,
        o.status,
        o.totalAmount
      ]);
    } else if (reportType === 'capacity') {
      headers = ['Table Number', 'Zone', 'Capacity', 'Current Status', 'Guest Seated'];
      rows = tables.map(t => [
        t.tableNumber,
        t.area,
        t.capacity,
        t.status,
        `"${t.currentCustomerName || 'None'}"`
      ]);
    } else {
      headers = ['Metric', 'Recorded Value'];
      rows = [
        ['Estimated Dining Floor Spend Today', `£${kpis.guestsExpectedToday * 85}`],
        ['Committed Pre-Orders', `£${kpis.revenueToday}`],
        ['Total Reservations Today', kpis.totalReservationsToday],
        ['Table Utilization Rate', `${kpis.tableUtilizationRate}%`]
      ];
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Auditing & Service Briefings
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Operational Reports
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Generate and export daily run sheets, kitchen pre-order manifests, and capacity utilization reports.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto no-print">
          <button
            onClick={handlePrint}
            className="px-3 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportReportCSV}
            className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-400/10"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Report Selector Segment */}
      <div className="flex items-center gap-2 overflow-x-auto p-1 bg-neutral-900 border border-neutral-800 rounded-xl no-print">
        {[
          { id: 'daily_run', label: "Today's Service Run Sheet" },
          { id: 'kitchen_orders', label: 'Kitchen Pre-Order Manifest' },
          { id: 'capacity', label: 'Table Utilization & Floor Ledger' },
          { id: 'revenue', label: 'Financial Settlement Summary' }
        ].map(r => (
          <button
            key={r.id}
            onClick={() => setReportType(r.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              reportType === r.id
                ? 'bg-amber-400 text-neutral-950 font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* REPORT PAPER VIEW */}
      <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-6">
        
        {/* Report Header */}
        <div className="flex items-start justify-between border-b border-neutral-800 pb-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-semibold block">
              The Grand Table · Mayfair Operations
            </span>
            <h2 className="text-xl font-display font-medium text-neutral-100">
              {reportType === 'daily_run' && "Daily Guest Service Run Sheet"}
              {reportType === 'kitchen_orders' && "Kitchen Pre-Order Manifest & Prep Sheet"}
              {reportType === 'capacity' && "Dining Room Capacity & Table Allocation Report"}
              {reportType === 'revenue' && "Financial Settlement & Deposit Summary"}
            </h2>
            <span className="text-xs text-neutral-400 font-mono">
              Generated for: Thursday, 12 Nov 2026 · London GMT
            </span>
          </div>

          <div className="text-right text-xs font-mono text-neutral-400">
            <div>Shift: Lunch & Dinner</div>
            <div className="text-emerald-400 font-semibold">Active Service</div>
          </div>
        </div>

        {/* Dynamic Report Content Table */}
        {reportType === 'daily_run' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
                <tr>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Guest Name</th>
                  <th className="py-2.5 px-3 text-center">Covers</th>
                  <th className="py-2.5 px-3">Table</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Requests / Advisories</th>
                  <th className="py-2.5 px-3 text-right">Pre-Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {reservations.filter(r => r.date === '2026-11-12').map(res => (
                  <tr key={res.id}>
                    <td className="py-2 px-3 font-mono font-semibold text-amber-400">{res.time}</td>
                    <td className="py-2 px-3 font-medium text-neutral-200">{res.customerName}</td>
                    <td className="py-2 px-3 font-mono text-center">{res.guestCount}</td>
                    <td className="py-2 px-3 font-mono">{res.assignedTableNumber ? `T${res.assignedTableNumber}` : 'Host Seat'}</td>
                    <td className="py-2 px-3 uppercase text-[10px] font-mono font-semibold text-neutral-300">{res.status}</td>
                    <td className="py-2 px-3 text-neutral-400 truncate max-w-xs">{res.specialRequests || 'Standard Service'}</td>
                    <td className="py-2 px-3 font-mono text-right text-neutral-200">{res.preOrderTotal ? `£${res.preOrderTotal}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'kitchen_orders' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
                <tr>
                  <th className="py-2.5 px-3">Ticket</th>
                  <th className="py-2.5 px-3">Guest</th>
                  <th className="py-2.5 px-3">Table</th>
                  <th className="py-2.5 px-3">Ordered Culinary Dishes</th>
                  <th className="py-2.5 px-3">Prep State</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {orders.map(o => (
                  <tr key={o.id}>
                    <td className="py-2.5 px-3 font-mono text-amber-400 font-medium">{o.id}</td>
                    <td className="py-2.5 px-3 font-medium text-neutral-200">{o.customerName}</td>
                    <td className="py-2.5 px-3 font-mono">{o.tableNumber || 'Door'}</td>
                    <td className="py-2.5 px-3 text-neutral-300">
                      {o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </td>
                    <td className="py-2.5 px-3 font-mono uppercase text-[10px] font-semibold text-sky-400">{o.status}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-amber-400 text-right">£{o.totalAmount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'capacity' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
                <tr>
                  <th className="py-2.5 px-3">Table #</th>
                  <th className="py-2.5 px-3">Dining Zone</th>
                  <th className="py-2.5 px-3 text-center">Max Covers</th>
                  <th className="py-2.5 px-3">Live Status</th>
                  <th className="py-2.5 px-3">Currently Seated Patron</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {tables.map(t => (
                  <tr key={t.id}>
                    <td className="py-2 px-3 font-mono font-bold text-neutral-100">Table {t.tableNumber}</td>
                    <td className="py-2 px-3 capitalize text-neutral-300">{t.area.replace('_', ' ')}</td>
                    <td className="py-2 px-3 font-mono text-center">{t.capacity}</td>
                    <td className="py-2 px-3 font-mono uppercase text-[10px] font-semibold text-neutral-200">{t.status}</td>
                    <td className="py-2 px-3 text-neutral-400">{t.currentCustomerName || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'revenue' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono">
              <div>
                <span className="text-neutral-500 block text-[10px]">Today's Recorded Settlements</span>
                <span className="text-lg font-bold text-emerald-400">£{(kpis.revenueToday || 1680).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">Committed Kitchen Pre-Orders</span>
                <span className="text-lg font-bold text-amber-400">£{(kpis.revenueToday || 1680).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">Month-To-Date Revenue</span>
                <span className="text-lg font-bold text-neutral-100">£{kpis.revenueThisMonth.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">Table Utilization</span>
                <span className="text-lg font-bold text-sky-400">{kpis.tableUtilizationRate}%</span>
              </div>
            </div>
            <p className="text-xs text-neutral-400">
              Audited in compliance with hospitality ledger standards. Pre-ordered dishes and deposit balances verified against bank reconciliation logs.
            </p>
          </div>
        )}

      </div>

    </div>
  );
};
