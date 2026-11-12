import React, { useState } from 'react';
import { navigate } from '../../router';
import { restaurantStore } from '../../store/restaurantStore';
import { StaffMember } from '../../types';
import { 
  LayoutDashboard, 
  CalendarCheck, 
  Grid2X2, 
  PlusCircle, 
  UtensilsCrossed, 
  Users, 
  MenuSquare, 
  CircleDollarSign, 
  BarChart3, 
  FileText, 
  Store, 
  ShieldCheck, 
  Bell, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface AdminSidebarProps {
  currentPath: string;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ currentPath }) => {
  const [collapsed, setCollapsed] = useState(false);
  const currentUser = restaurantStore.getCurrentUser();
  const reservations = restaurantStore.getReservations();
  const orders = restaurantStore.getMealOrders();
  const notifs = restaurantStore.getNotifications();

  const pendingReservationsCount = reservations.filter(r => r.status === 'pending').length;
  const activeOrdersCount = orders.filter(o => o.status === 'pending' || o.status === 'accepted' || o.status === 'preparing').length;
  const unreadNotifsCount = notifs.filter(n => !n.read).length;

  const handleLogout = () => {
    restaurantStore.logout();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Reservations', path: '/admin/reservations', icon: CalendarCheck, badge: pendingReservationsCount, badgeColor: 'bg-amber-500/20 text-amber-300' },
    { label: 'Table Management', path: '/admin/tables', icon: Grid2X2 },
    { label: 'Add Reservation', path: '/admin/add-reservation', icon: PlusCircle },
    { label: 'Meal Pre-Orders', path: '/admin/orders', icon: UtensilsCrossed, badge: activeOrdersCount, badgeColor: 'bg-blue-500/20 text-blue-300' },
    { label: 'Customers CRM', path: '/admin/customers', icon: Users },
    { label: 'Menu & Dishes', path: '/admin/menu', icon: MenuSquare },
    { label: 'Revenue & Ledger', path: '/admin/revenue', icon: CircleDollarSign },
    { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Operational Reports', path: '/admin/reports', icon: FileText },
    { label: 'Restaurant Profile', path: '/admin/restaurant', icon: Store },
    { label: 'Staff & Roles', path: '/admin/staff', icon: ShieldCheck },
    { label: 'Notifications', path: '/admin/notifications', icon: Bell, badge: unreadNotifsCount, badgeColor: 'bg-rose-500/20 text-rose-300' },
    { label: 'System Settings', path: '/admin/settings', icon: Settings }
  ];

  return (
    <aside
      className={`bg-neutral-950 border-r border-neutral-800/80 transition-all duration-300 flex flex-col justify-between shrink-0 z-30 ${
        collapsed ? 'w-18' : 'w-64'
      }`}
    >
      {/* Top Brand Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-neutral-800/80">
          {!collapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="font-display font-medium text-lg text-neutral-100 truncate">
                The Grand Table
              </span>
              <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded shrink-0">
                SaaS
              </span>
            </div>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 rounded-lg transition-colors ml-auto cursor-pointer"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer group relative ${
                  isActive
                    ? 'bg-amber-400/10 text-amber-300 font-semibold border-l-2 border-amber-400'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-neutral-400 group-hover:text-neutral-200'}`} />
                
                {!collapsed && (
                  <span className="truncate flex-1">{item.label}</span>
                )}

                {!collapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-semibold ${item.badgeColor || 'bg-neutral-800 text-neutral-300'}`}>
                    {item.badge}
                  </span>
                )}

                {collapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout */}
      <div className="p-3 border-t border-neutral-800/80 bg-neutral-950/80 space-y-2">
        {!collapsed && (
          <a
            href="#/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-1.5 text-[11px] text-neutral-400 hover:text-amber-300 rounded hover:bg-neutral-900 transition-colors"
          >
            <span>View Public Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-bold text-amber-300 text-xs shrink-0">
            {currentUser?.name.charAt(0) || 'A'}
          </div>

          {!collapsed && (
            <div className="overflow-hidden flex-1">
              <span className="text-xs font-semibold text-neutral-200 block truncate">
                {currentUser?.name || 'Administrator'}
              </span>
              <span className="text-[10px] text-neutral-500 capitalize block truncate">
                {currentUser?.role.replace('_', ' ') || 'Admin'}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="p-1.5 text-neutral-500 hover:text-red-400 rounded-lg hover:bg-neutral-800 transition-colors ml-auto cursor-pointer"
            title="Log Out of Management System"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

    </aside>
  );
};
