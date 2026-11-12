import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { StaffMember, StaffRole } from '../../types';
import { Modal } from '../common/Modal';
import { 
  ShieldCheck, 
  UserPlus, 
  Users, 
  Lock, 
  Check, 
  X, 
  Mail, 
  Phone,
  Sparkles
} from 'lucide-react';

export const StaffManager: React.FC = () => {
  const staff = restaurantStore.getStaffMembers();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New staff form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<StaffRole>('reservation_staff');

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    restaurantStore.addStaffMember({
      name,
      email,
      phone,
      role,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      active: true,
      lastLogin: new Date().toISOString()
    });

    setIsAddModalOpen(false);
    setName('');
    setEmail('');
    setPhone('');
  };

  // Permissions matrix
  const permissions = [
    { feature: 'View & Manage Reservations', owner: true, admin: true, manager: true, reservation: true, kitchen: false },
    { feature: 'Floor Plan & Table Turnover', owner: true, admin: true, manager: true, reservation: true, kitchen: false },
    { feature: 'Kitchen Pre-Order Board', owner: true, admin: true, manager: true, reservation: false, kitchen: true },
    { feature: 'Guest CRM & Spending Dossier', owner: true, admin: true, manager: true, reservation: true, kitchen: false },
    { feature: 'Financial Analytics & Revenue', owner: true, admin: true, manager: false, reservation: false, kitchen: false },
    { feature: 'Menu & Pricing Engineering', owner: true, admin: true, manager: false, reservation: false, kitchen: false },
    { feature: 'Restaurant Operating Policies', owner: true, admin: true, manager: false, reservation: false, kitchen: false },
    { feature: 'Staff Accounts & Role Assign', owner: true, admin: false, manager: false, reservation: false, kitchen: false }
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Access Control & Governance
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Staff & Permissions Matrix
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Role-based authorization and operational account directory across management and culinary divisions.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {/* Staff Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map(member => (
          <div
            key={member.id}
            className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex items-start gap-3.5 shadow-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-neutral-800 overflow-hidden shrink-0">
              <img
                src={member.avatarUrl}
                alt={member.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1 flex-1 overflow-hidden">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-neutral-100 truncate">{member.name}</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded uppercase font-semibold bg-neutral-800 text-amber-400 border border-neutral-700">
                  {member.role.replace('_', ' ')}
                </span>
              </div>

              <div className="text-[11px] text-neutral-400 font-mono truncate">{member.email}</div>
              <div className="text-[11px] text-neutral-500 font-mono">{member.phone}</div>

              <div className="pt-2 text-[10px] text-neutral-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Active Staff Member</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ROLE PERMISSION MATRIX TABLE */}
      <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-neutral-100">
            Role Permission Matrix (RBAC)
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Server-enforced access levels governing administrative endpoints and dashboard modules.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 bg-neutral-950/80 border-b border-neutral-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Functional Domain</th>
                <th className="py-3 px-4 font-semibold text-center">Owner</th>
                <th className="py-3 px-4 font-semibold text-center">Admin</th>
                <th className="py-3 px-4 font-semibold text-center">Manager</th>
                <th className="py-3 px-4 font-semibold text-center">Host Staff</th>
                <th className="py-3 px-4 font-semibold text-center">Kitchen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 font-mono">
              {permissions.map((perm, idx) => (
                <tr key={idx} className="hover:bg-neutral-800/30">
                  <td className="py-2.5 px-4 font-sans text-neutral-200">{perm.feature}</td>
                  <td className="py-2.5 px-4 text-center text-emerald-400">
                    {perm.owner ? <Check className="w-4 h-4 mx-auto" /> : <X className="w-4 h-4 mx-auto text-neutral-600" />}
                  </td>
                  <td className="py-2.5 px-4 text-center text-emerald-400">
                    {perm.admin ? <Check className="w-4 h-4 mx-auto" /> : <X className="w-4 h-4 mx-auto text-neutral-600" />}
                  </td>
                  <td className="py-2.5 px-4 text-center text-emerald-400">
                    {perm.manager ? <Check className="w-4 h-4 mx-auto" /> : <X className="w-4 h-4 mx-auto text-neutral-600" />}
                  </td>
                  <td className="py-2.5 px-4 text-center text-emerald-400">
                    {perm.reservation ? <Check className="w-4 h-4 mx-auto" /> : <X className="w-4 h-4 mx-auto text-neutral-600" />}
                  </td>
                  <td className="py-2.5 px-4 text-center text-emerald-400">
                    {perm.kitchen ? <Check className="w-4 h-4 mx-auto" /> : <X className="w-4 h-4 mx-auto text-neutral-600" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD STAFF MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Staff Member"
        subtitle="Provision a new employee profile with designated system permissions."
        maxWidth="md"
      >
        <form onSubmit={handleAddStaff} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jean-Luc Moreau"
              className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Work Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jl.moreau@thegrandtable.co.uk"
              className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+44 7700 900..."
              className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Operational Role & Permission Set
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
            >
              <option value="administrator">Administrator (Operations & Settings)</option>
              <option value="manager">General Manager (Floor, Reservations, Reports)</option>
              <option value="reservation_staff">Host Staff (Door Check-In, Reservations)</option>
              <option value="kitchen_staff">Kitchen Staff (Pre-Order Tickets)</option>
              <option value="owner">Restaurant Owner (Full Access)</option>
            </select>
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
              Provision Account
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
