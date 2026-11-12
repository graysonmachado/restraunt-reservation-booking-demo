import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { Table, TableStatus, DiningAreaType } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { 
  Grid2X2, 
  LayoutTemplate, 
  List, 
  Plus, 
  Users, 
  Sparkles, 
  Edit, 
  Trash2, 
  Check, 
  Brush, 
  AlertCircle,
  Armchair
} from 'lucide-react';

export const TableManager: React.FC = () => {
  const [viewMode, setViewMode] = useState<'floor' | 'grid' | 'list'>('floor');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New table form state
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newCapacity, setNewCapacity] = useState(4);
  const [newArea, setNewArea] = useState<DiningAreaType>('main_dining');
  const [newShape, setNewShape] = useState<Table['shape']>('square');
  const [newNotes, setNewNotes] = useState('');

  const tables = restaurantStore.getTables();
  const reservations = restaurantStore.getReservations();

  const filteredTables = tables.filter(t => {
    if (selectedArea !== 'all' && t.area !== selectedArea) return false;
    return true;
  });

  const handleTableClick = (tbl: Table) => {
    setSelectedTable(tbl);
    setIsDetailModalOpen(true);
  };

  const handleStatusUpdate = (status: TableStatus) => {
    if (!selectedTable) return;
    restaurantStore.updateTableStatus(selectedTable.id, status);
    setSelectedTable(restaurantStore.getTableById(selectedTable.id) || null);
  };

  const handleAddTableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNumber.trim()) return;

    restaurantStore.addTable({
      tableNumber: newTableNumber.trim().toUpperCase(),
      capacity: newCapacity,
      minCapacity: Math.max(1, Math.floor(newCapacity / 2)),
      area: newArea,
      shape: newShape,
      status: 'available',
      posX: 50,
      posY: 50,
      isActive: true,
      notes: newNotes.trim() || undefined
    });

    setIsAddModalOpen(false);
    setNewTableNumber('');
    setNewNotes('');
  };

  const handleDeleteTable = (id: string) => {
    if (confirm('Are you sure you want to remove this table from service?')) {
      restaurantStore.deleteTable(id);
      setIsDetailModalOpen(false);
    }
  };

  // Status counters
  const statusCounts = {
    available: tables.filter(t => t.status === 'available').length,
    reserved: tables.filter(t => t.status === 'reserved').length,
    occupied: tables.filter(t => t.status === 'occupied').length,
    cleaning: tables.filter(t => t.status === 'cleaning').length,
    unavailable: tables.filter(t => t.status === 'unavailable').length
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Floor Architecture & Seating
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Table Management
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time floor plan layout, seating occupancy states, and dining room section management.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* View Mode Switcher */}
          <div className="flex items-center p-1 bg-neutral-900 border border-neutral-800 rounded-lg text-xs">
            <button
              onClick={() => setViewMode('floor')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'floor' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              <span>Floor Plan</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-neutral-800 text-neutral-100 font-semibold' : 'text-neutral-400'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Table</span>
          </button>
        </div>
      </div>

      {/* Status Bar Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
          <div className="text-xs">
            <span className="text-neutral-500 block">Available</span>
            <span className="font-mono text-emerald-400 font-bold text-lg">{statusCounts.available}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        </div>

        <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
          <div className="text-xs">
            <span className="text-neutral-500 block">Reserved</span>
            <span className="font-mono text-amber-400 font-bold text-lg">{statusCounts.reserved}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
        </div>

        <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
          <div className="text-xs">
            <span className="text-neutral-500 block">Occupied</span>
            <span className="font-mono text-sky-400 font-bold text-lg">{statusCounts.occupied}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
        </div>

        <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
          <div className="text-xs">
            <span className="text-neutral-500 block">Turnover Cleaning</span>
            <span className="font-mono text-violet-400 font-bold text-lg">{statusCounts.cleaning}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
        </div>

        <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
          <div className="text-xs">
            <span className="text-neutral-500 block">Out of Service</span>
            <span className="font-mono text-neutral-400 font-bold text-lg">{statusCounts.unavailable}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-neutral-600" />
        </div>
      </div>

      {/* Dining Area Segment Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: `All Dining Zones (${tables.length})` },
          { id: 'main_dining', label: 'Main Dining Hall (10 Tables)' },
          { id: 'garden_terrace', label: 'The Garden Terrace (6 Tables)' },
          { id: 'cellar_private', label: 'Cellar Suite (3 Salons)' },
          { id: 'chefs_counter', label: "Chef's Counter (5 High-Tops)" }
        ].map(a => (
          <button
            key={a.id}
            onClick={() => setSelectedArea(a.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedArea === a.id
                ? 'bg-neutral-100 text-neutral-950 font-semibold'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* VIEW 1: INTERACTIVE FLOOR PLAN VIEW */}
      {viewMode === 'floor' && (
        <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between text-xs text-neutral-400 pb-2 border-b border-neutral-800/80">
            <span>Mayfair Dining Level Blueprint (Click any table to update status or assign covers)</span>
            <span className="font-mono text-amber-400">Scale: 1:1 Live Sync</span>
          </div>

          {/* Interactive Visual Blueprint Canvas */}
          <div className="relative w-full h-[540px] bg-neutral-900/50 rounded-xl border border-neutral-800/80 overflow-hidden select-none p-4">
            
            {/* Subtle grid mesh */}
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

            {/* Architectural Area Dividers */}
            <div className="absolute top-3 left-4 text-[10px] font-mono uppercase tracking-widest text-neutral-500 font-semibold pointer-events-none">
              North Windows · Berkeley Square View
            </div>

            <div className="absolute bottom-3 right-4 text-[10px] font-mono uppercase tracking-widest text-neutral-500 font-semibold pointer-events-none">
              Executive Kitchen & Sommelier Vault →
            </div>

            {/* Table Nodes positioned on blueprint */}
            {filteredTables.map(tbl => {
              let statusBorder = 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300';
              if (tbl.status === 'occupied') statusBorder = 'border-sky-500/50 bg-sky-950/30 text-sky-300';
              if (tbl.status === 'reserved') statusBorder = 'border-amber-500/50 bg-amber-950/30 text-amber-300';
              if (tbl.status === 'cleaning') statusBorder = 'border-violet-500/50 bg-violet-950/30 text-violet-300';
              if (tbl.status === 'unavailable') statusBorder = 'border-neutral-700 bg-neutral-900 text-neutral-500';

              const shapeStyles = {
                round: 'rounded-full',
                square: 'rounded-xl',
                rectangular: 'rounded-lg w-24 h-16',
                booth: 'rounded-2xl border-dashed'
              }[tbl.shape] || 'rounded-xl';

              return (
                <div
                  key={tbl.id}
                  onClick={() => handleTableClick(tbl)}
                  style={{
                    left: `${tbl.posX}%`,
                    top: `${tbl.posY}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  className={`absolute p-2.5 border-2 shadow-lg cursor-pointer hover:scale-110 hover:z-20 transition-all flex flex-col items-center justify-center text-center ${shapeStyles} ${statusBorder}`}
                  title={`Table ${tbl.tableNumber}: ${tbl.status.toUpperCase()} (${tbl.capacity} max)`}
                >
                  <span className="font-mono font-bold text-xs">{tbl.tableNumber}</span>
                  <span className="text-[10px] opacity-80 font-mono">{tbl.capacity}p</span>

                  {tbl.currentCustomerName && (
                    <span className="text-[9px] font-sans truncate max-w-[80px] text-neutral-200 mt-0.5">
                      {tbl.currentCustomerName.split(' ')[0]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredTables.map(tbl => (
            <div
              key={tbl.id}
              onClick={() => handleTableClick(tbl)}
              className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-600 transition-all cursor-pointer space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-base text-neutral-100">
                  Table {tbl.tableNumber}
                </span>
                <span className="text-xs font-mono text-neutral-400">
                  {tbl.capacity} max
                </span>
              </div>

              <div className="text-[11px] text-neutral-400 capitalize">
                {tbl.area.replace('_', ' ')} · {tbl.shape}
              </div>

              {tbl.currentCustomerName ? (
                <div className="text-xs text-amber-300 font-medium truncate">
                  {tbl.currentCustomerName}
                </div>
              ) : (
                <div className="text-[11px] text-neutral-500 italic">No active party</div>
              )}

              <div className="pt-2 border-t border-neutral-800">
                <StatusBadge status={tbl.status} type="table" size="sm" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 3: LIST VIEW */}
      {viewMode === 'list' && (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 bg-neutral-950/80 border-b border-neutral-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Table #</th>
                <th className="py-3 px-4 font-semibold">Dining Zone</th>
                <th className="py-3 px-4 font-semibold text-center">Capacity</th>
                <th className="py-3 px-4 font-semibold">Shape</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Active Guest</th>
                <th className="py-3 px-4 font-semibold">Notes</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredTables.map(tbl => (
                <tr key={tbl.id} className="hover:bg-neutral-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-neutral-100">
                    Table {tbl.tableNumber}
                  </td>
                  <td className="py-3 px-4 capitalize text-neutral-300">
                    {tbl.area.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-neutral-300">
                    {tbl.capacity}
                  </td>
                  <td className="py-3 px-4 capitalize text-neutral-400">
                    {tbl.shape}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={tbl.status} type="table" size="sm" />
                  </td>
                  <td className="py-3 px-4 text-neutral-200">
                    {tbl.currentCustomerName || <span className="text-neutral-500">—</span>}
                  </td>
                  <td className="py-3 px-4 text-neutral-400 truncate max-w-xs">
                    {tbl.notes || '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleTableClick(tbl)}
                      className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs rounded transition-colors"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TABLE DETAIL & STATUS MODAL */}
      {selectedTable && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Table ${selectedTable.tableNumber} Controls`}
          subtitle={`Located in ${selectedTable.area.replace('_', ' ')} · ${selectedTable.shape} configuration`}
          maxWidth="md"
        >
          <div className="space-y-6">
            
            {/* Status Switcher Buttons */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Update Table Operational Status
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleStatusUpdate('available')}
                  className={`p-2.5 rounded-lg border font-medium text-left transition-colors cursor-pointer ${
                    selectedTable.status === 'available'
                      ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <span className="font-semibold block text-emerald-400">Mark Available</span>
                  <span className="text-[10px] text-neutral-400">Ready for walk-in or booking</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusUpdate('occupied')}
                  className={`p-2.5 rounded-lg border font-medium text-left transition-colors cursor-pointer ${
                    selectedTable.status === 'occupied'
                      ? 'bg-sky-950/40 border-sky-500 text-sky-300 ring-1 ring-sky-500'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <span className="font-semibold block text-sky-400">Mark Occupied</span>
                  <span className="text-[10px] text-neutral-400">Guests seated and dining</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusUpdate('cleaning')}
                  className={`p-2.5 rounded-lg border font-medium text-left transition-colors cursor-pointer ${
                    selectedTable.status === 'cleaning'
                      ? 'bg-violet-950/40 border-violet-500 text-violet-300 ring-1 ring-violet-500'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <span className="font-semibold block text-violet-400">Mark Cleaning</span>
                  <span className="text-[10px] text-neutral-400">Turnover sanitization queue</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusUpdate('reserved')}
                  className={`p-2.5 rounded-lg border font-medium text-left transition-colors cursor-pointer ${
                    selectedTable.status === 'reserved'
                      ? 'bg-amber-950/40 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <span className="font-semibold block text-amber-400">Mark Reserved</span>
                  <span className="text-[10px] text-neutral-400">Held for upcoming arrival</span>
                </button>
              </div>
            </div>

            {/* Table Details */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Current Seating Capacity:</span>
                <span className="font-mono text-neutral-200 font-semibold">{selectedTable.capacity} covers</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Current Guest Seated:</span>
                <span className="text-neutral-200">{selectedTable.currentCustomerName || 'None'}</span>
              </div>
              {selectedTable.notes && (
                <div className="pt-2 border-t border-neutral-800 text-neutral-400">
                  <span className="block text-[11px] font-semibold text-neutral-300">Notes:</span>
                  <p>{selectedTable.notes}</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-neutral-800 flex justify-between items-center">
              <button
                type="button"
                onClick={() => handleDeleteTable(selectedTable.id)}
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Table</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </Modal>
      )}

      {/* ADD TABLE MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Restaurant Table"
        subtitle="Add a new physical dining table or private salon to the floor inventory."
        maxWidth="md"
      >
        <form onSubmit={handleAddTableSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Table Identifier / Number *
            </label>
            <input
              type="text"
              required
              value={newTableNumber}
              onChange={(e) => setNewTableNumber(e.target.value)}
              placeholder="e.g. M11, T7, or VIP-1"
              className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Max Capacity (Guests)
              </label>
              <input
                type="number"
                min={1}
                max={24}
                value={newCapacity}
                onChange={(e) => setNewCapacity(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Table Shape
              </label>
              <select
                value={newShape}
                onChange={(e) => setNewShape(e.target.value as any)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              >
                <option value="square">Square</option>
                <option value="round">Round Banquet</option>
                <option value="rectangular">Rectangular</option>
                <option value="booth">Plush Velvet Booth</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Dining Area / Zone
            </label>
            <select
              value={newArea}
              onChange={(e) => setNewArea(e.target.value as any)}
              className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
            >
              <option value="main_dining">Main Dining Hall</option>
              <option value="garden_terrace">The Garden Terrace</option>
              <option value="cellar_private">The Cellar Private Suite</option>
              <option value="chefs_counter">Chef Montgomery's Counter</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Special Placement Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="e.g. Window alcove, acoustic corner, high-chair suitable"
              className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="pt-4 border-t border-neutral-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-3 py-1.5 text-xs text-neutral-400 hover:text-neutral-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Save Table
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
