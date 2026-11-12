import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { Reservation, ReservationStatus, Table } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { 
  Search, 
  Filter, 
  Download, 
  Calendar, 
  Clock, 
  Users, 
  MapPin, 
  Check, 
  X, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Edit, 
  Utensils, 
  UserCheck,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export const ReservationManager: React.FC = () => {
  const [filterDate, setFilterDate] = useState<'all' | 'today' | 'tomorrow' | 'week'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Edit form state
  const [editTableId, setEditTableId] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editGuestCount, setEditGuestCount] = useState(2);
  const [editNotes, setEditNotes] = useState('');

  const reservations = restaurantStore.getReservations();
  const tables = restaurantStore.getTables();
  const orders = restaurantStore.getMealOrders();

  // Filter reservations
  const filteredReservations = reservations.filter(r => {
    // Date filter
    if (filterDate === 'today' && r.date !== '2026-11-12') return false;
    if (filterDate === 'tomorrow' && r.date !== '2026-11-13') return false;
    if (filterDate === 'week') {
      const isPastOrCurrentWeek = r.date >= '2026-11-06' && r.date <= '2026-11-14';
      if (!isPastOrCurrentWeek) return false;
    }

    // Status filter
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = r.customerName.toLowerCase().includes(q);
      const matchEmail = r.customerEmail.toLowerCase().includes(q);
      const matchRef = r.reference.toLowerCase().includes(q);
      const matchPhone = r.customerPhone.includes(q);
      if (!matchName && !matchEmail && !matchRef && !matchPhone) return false;
    }

    return true;
  });

  const handleOpenDetail = (res: Reservation) => {
    setSelectedReservation(res);
    setIsDetailModalOpen(true);
  };

  const handleOpenEdit = (res: Reservation) => {
    setSelectedReservation(res);
    setEditTableId(res.assignedTableId || '');
    setEditTime(res.time);
    setEditGuestCount(res.guestCount);
    setEditNotes(res.internalNotes || '');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReservation) return;

    const assignedTable = tables.find(t => t.id === editTableId);

    restaurantStore.updateReservation(selectedReservation.id, {
      assignedTableId: editTableId || undefined,
      assignedTableNumber: assignedTable ? assignedTable.tableNumber : undefined,
      time: editTime,
      guestCount: editGuestCount,
      internalNotes: editNotes
    });

    setIsEditModalOpen(false);
    setSelectedReservation(restaurantStore.getReservationById(selectedReservation.id) || null);
  };

  const handleStatusChange = (id: string, status: ReservationStatus) => {
    restaurantStore.updateReservationStatus(id, status);
    if (selectedReservation && selectedReservation.id === id) {
      setSelectedReservation(restaurantStore.getReservationById(id) || null);
    }
  };

  // CSV Export functionality
  const handleExportCSV = () => {
    const headers = ['Reference', 'Customer Name', 'Email', 'Phone', 'Date', 'Time', 'Guests', 'Table', 'Status', 'Pre-Order Total', 'Created At'];
    const rows = filteredReservations.map(r => [
      r.reference,
      `"${r.customerName}"`,
      r.customerEmail,
      `"${r.customerPhone}"`,
      r.date,
      r.time,
      r.guestCount,
      r.assignedTableNumber || 'Unassigned',
      r.status,
      r.preOrderTotal || 0,
      r.createdAt
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reservations_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Front-Of-House Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Reservation Management
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            View, approve, reassign tables, and track arrival states across all dining zones.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-amber-400" />
          <span>Export Filtered CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
        
        {/* Date Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-neutral-950 border border-neutral-800 rounded-lg text-xs overflow-x-auto">
            <button
              onClick={() => setFilterDate('all')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filterDate === 'all' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              All Dates ({reservations.length})
            </button>
            <button
              onClick={() => setFilterDate('today')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filterDate === 'today' ? 'bg-amber-400 text-neutral-950 font-semibold' : 'text-neutral-400'
              }`}
            >
              Today (Nov 12)
            </button>
            <button
              onClick={() => setFilterDate('tomorrow')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filterDate === 'tomorrow' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              Tomorrow (Nov 13)
            </button>
            <button
              onClick={() => setFilterDate('week')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filterDate === 'week' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              This Week
            </button>
          </div>

          {/* Status Segment Filter */}
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="text-xs text-neutral-500 shrink-0">Status:</span>
            {['all', 'pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show'].map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 rounded text-xs capitalize whitespace-nowrap transition-colors cursor-pointer ${
                  filterStatus === st 
                    ? 'bg-neutral-200 text-neutral-950 font-bold' 
                    : 'bg-neutral-950 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, email, telephone, or booking reference..."
            className="w-full bg-neutral-950 border border-neutral-700 pl-9 pr-4 py-2 rounded-lg text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>

      </div>

      {/* RESERVATIONS DATA TABLE */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 bg-neutral-950/80 border-b border-neutral-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Ref Code</th>
                <th className="py-3 px-4 font-semibold">Guest Name</th>
                <th className="py-3 px-4 font-semibold">Contact</th>
                <th className="py-3 px-4 font-semibold">Date & Time</th>
                <th className="py-3 px-4 font-semibold text-center">Party</th>
                <th className="py-3 px-4 font-semibold">Table</th>
                <th className="py-3 px-4 font-semibold">Pre-Order</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredReservations.map(res => (
                <tr key={res.id} className="hover:bg-neutral-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-amber-400">
                    {res.reference}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-neutral-100 block">{res.customerName}</span>
                    {res.specialOccasion && res.specialOccasion !== 'none' && (
                      <span className="text-[10px] text-amber-300 capitalize block">
                        ★ {res.specialOccasion.replace('_', ' ')}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-neutral-400 font-mono text-[11px]">
                    <div>{res.customerEmail}</div>
                    <div className="text-neutral-500">{res.customerPhone}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-200">
                    <div>{res.date}</div>
                    <div className="text-amber-400 font-semibold">{res.time}</div>
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-neutral-300">
                    {res.guestCount}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {res.assignedTableNumber ? (
                      <span className="text-neutral-200 font-medium bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
                        Table {res.assignedTableNumber}
                      </span>
                    ) : (
                      <span className="text-neutral-500 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {res.hasPreOrder ? (
                      <span className="text-[11px] font-mono font-semibold text-amber-400 flex items-center gap-1">
                        <Utensils className="w-3 h-3" />
                        <span>£{res.preOrderTotal}</span>
                      </span>
                    ) : (
                      <span className="text-neutral-600">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={res.status} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenDetail(res)}
                        className="p-1.5 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 rounded transition-colors"
                        title="View Full Booking Dossier"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(res)}
                        className="p-1.5 text-neutral-400 hover:text-amber-300 hover:bg-neutral-800 rounded transition-colors"
                        title="Edit Reservation & Reassign Table"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      {res.status === 'pending' && (
                        <button
                          onClick={() => handleStatusChange(res.id, 'confirmed')}
                          className="p-1.5 text-emerald-400 hover:bg-emerald-950/40 rounded transition-colors"
                          title="Accept & Confirm"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {res.status === 'confirmed' && (
                        <button
                          onClick={() => handleStatusChange(res.id, 'checked_in')}
                          className="px-2 py-0.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 rounded text-[11px] font-medium"
                          title="Check In Guests"
                        >
                          Check In
                        </button>
                      )}
                      {res.status === 'checked_in' && (
                        <button
                          onClick={() => handleStatusChange(res.id, 'completed')}
                          className="px-2 py-0.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded text-[11px] font-medium"
                          title="Mark Service Completed"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredReservations.length === 0 && (
          <div className="p-12 text-center text-xs text-neutral-400 space-y-1">
            <p>No reservations found matching the selected filters.</p>
            <button
              onClick={() => {
                setFilterDate('all');
                setFilterStatus('all');
                setSearchQuery('');
              }}
              className="text-amber-400 underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* DETAIL MODAL / DOSSIER */}
      {selectedReservation && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Booking Dossier: ${selectedReservation.reference}`}
          subtitle={`Created on ${selectedReservation.createdAt.slice(0, 10)} via ${selectedReservation.source.replace('_', ' ')}`}
          maxWidth="xl"
        >
          <div className="space-y-6">
            
            {/* Top Overview Strip */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-neutral-950 border border-neutral-800">
              <div className="space-y-0.5">
                <span className="text-lg font-semibold text-neutral-100">{selectedReservation.customerName}</span>
                <div className="text-xs text-neutral-400 font-mono">
                  {selectedReservation.customerEmail} · {selectedReservation.customerPhone}
                </div>
              </div>
              <StatusBadge status={selectedReservation.status} />
            </div>

            {/* Booking Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-neutral-950 border border-neutral-800 text-xs">
              <div>
                <span className="text-neutral-500 block">Date</span>
                <span className="font-semibold text-neutral-200 font-mono">{selectedReservation.date}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Time</span>
                <span className="font-semibold text-amber-400 font-mono">{selectedReservation.time}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Guests</span>
                <span className="font-semibold text-neutral-200 font-mono">{selectedReservation.guestCount} Covers</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Assigned Table</span>
                <span className="font-semibold text-neutral-200 font-mono">
                  {selectedReservation.assignedTableNumber ? `Table ${selectedReservation.assignedTableNumber}` : 'Unassigned'}
                </span>
              </div>
            </div>

            {/* Requests & Notes */}
            <div className="space-y-3 text-xs">
              {selectedReservation.specialOccasion && selectedReservation.specialOccasion !== 'none' && (
                <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-amber-300">
                  <span className="font-semibold">Special Occasion:</span> {selectedReservation.specialOccasion.replace('_', ' ')}
                </div>
              )}

              {selectedReservation.specialRequests && (
                <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300">
                  <span className="font-semibold text-neutral-400 block mb-0.5">Guest Special Requests:</span>
                  <p className="italic">"{selectedReservation.specialRequests}"</p>
                </div>
              )}

              {selectedReservation.dietaryPreferences && selectedReservation.dietaryPreferences.length > 0 && (
                <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300">
                  <span className="font-semibold text-neutral-400 block mb-0.5">Dietary & Allergen Advisories:</span>
                  <p>{selectedReservation.dietaryPreferences.join(', ')}</p>
                </div>
              )}

              {selectedReservation.internalNotes && (
                <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300">
                  <span className="font-semibold text-neutral-400 block mb-0.5">Internal Staff Notes:</span>
                  <p>{selectedReservation.internalNotes}</p>
                </div>
              )}
            </div>

            {/* Meal Pre-Order Section */}
            {selectedReservation.hasPreOrder && (
              <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-200 border-b border-neutral-800 pb-2">
                  <span>Pre-Ordered Kitchen Selections</span>
                  <span className="text-amber-400 font-mono">Total: £{selectedReservation.preOrderTotal}</span>
                </div>
                <div className="space-y-1.5 text-xs text-neutral-400 pt-1">
                  {orders.find(o => o.reservationId === selectedReservation.id)?.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{item.quantity}x {item.name}</span>
                      <span className="font-mono text-neutral-200">£{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions Bar */}
            <div className="pt-4 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {selectedReservation.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleStatusChange(selectedReservation.id, 'confirmed');
                        setIsDetailModalOpen(false);
                      }}
                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Accept Booking
                    </button>
                    <button
                      onClick={() => {
                        handleStatusChange(selectedReservation.id, 'rejected');
                        setIsDetailModalOpen(false);
                      }}
                      className="px-3 py-1.5 bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Decline
                    </button>
                  </>
                )}

                {selectedReservation.status === 'confirmed' && (
                  <button
                    onClick={() => {
                      handleStatusChange(selectedReservation.id, 'checked_in');
                      setIsDetailModalOpen(false);
                    }}
                    className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 text-neutral-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Check In Guests
                  </button>
                )}

                {selectedReservation.status === 'checked_in' && (
                  <button
                    onClick={() => {
                      handleStatusChange(selectedReservation.id, 'completed');
                      setIsDetailModalOpen(false);
                    }}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Mark Service Completed
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    handleOpenEdit(selectedReservation);
                  }}
                  className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Edit / Reassign Table
                </button>
                {selectedReservation.status !== 'cancelled' && selectedReservation.status !== 'completed' && (
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to cancel this reservation?')) {
                        handleStatusChange(selectedReservation.id, 'cancelled');
                        setIsDetailModalOpen(false);
                      }
                    }}
                    className="px-3 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded transition-colors cursor-pointer"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>

          </div>
        </Modal>
      )}

      {/* EDIT & TABLE REASSIGNMENT MODAL */}
      {selectedReservation && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title={`Edit Reservation: ${selectedReservation.reference}`}
          subtitle={`Customer: ${selectedReservation.customerName}`}
          maxWidth="md"
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Reassign Dining Table
              </label>
              <select
                value={editTableId}
                onChange={(e) => setEditTableId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              >
                <option value="">No table assigned (Host allocates at door)</option>
                {tables.map(tbl => (
                  <option key={tbl.id} value={tbl.id}>
                    Table {tbl.tableNumber} – {tbl.area.replace('_', ' ')} (Max {tbl.capacity} covers, {tbl.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                  Booking Time
                </label>
                <input
                  type="text"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                  Guest Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={editGuestCount}
                  onChange={(e) => setEditGuestCount(Number(e.target.value))}
                  className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Internal Operational Notes
              </label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Notes for floor staff or kitchen..."
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="pt-4 border-t border-neutral-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-3 py-1.5 text-xs text-neutral-400 hover:text-neutral-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
};
