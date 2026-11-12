import React, { useState, useEffect } from 'react';
import { useAppRoute, matchRoute, navigate } from './router';
import { restaurantStore } from './store/restaurantStore';

// Public Components
import { PublicNavbar } from './components/public/PublicNavbar';
import { PublicFooter } from './components/public/PublicFooter';
import { PublicHomePage } from './components/public/PublicHomePage';
import { RestaurantCatalogPage } from './components/public/RestaurantCatalogPage';
import { RestaurantDetailPage } from './components/public/RestaurantDetailPage';
import { RestaurantMenuPage } from './components/public/RestaurantMenuPage';
import { BookingWizard } from './components/public/BookingWizard';
import { ReservationLookupModal } from './components/public/ReservationLookupModal';

// Admin Components
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminSidebar } from './components/admin/AdminSidebar';
import { AdminNavbar } from './components/admin/AdminNavbar';
import { AdminOverview } from './components/admin/AdminOverview';
import { ReservationManager } from './components/admin/ReservationManager';
import { TableManager } from './components/admin/TableManager';
import { ManualReservationModal } from './components/admin/ManualReservationModal';
import { OrderManager } from './components/admin/OrderManager';
import { CustomerManager } from './components/admin/CustomerManager';
import { MenuManager } from './components/admin/MenuManager';
import { RevenueView } from './components/admin/RevenueView';
import { AnalyticsView } from './components/admin/AnalyticsView';
import { ReportsView } from './components/admin/ReportsView';
import { RestaurantSettings } from './components/admin/RestaurantSettings';
import { StaffManager } from './components/admin/StaffManager';
import { NotificationCenter } from './components/admin/NotificationCenter';
import { PlatformSettings } from './components/admin/PlatformSettings';

export default function App() {
  const route = useAppRoute();
  const [, setTick] = useState(0);
  const [isLookupModalOpen, setIsLookupModalOpen] = useState(false);

  // Subscribe to central reactive store updates
  useEffect(() => {
    const unsubscribe = restaurantStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return unsubscribe;
  }, []);

  const path = route.path || '/';

  // Check if route is admin
  const isAdmin = path.startsWith('/admin');

  // If on admin login page
  if (path === '/admin/login') {
    return <AdminLogin />;
  }

  // If in admin dashboard routes (requires authentication)
  if (isAdmin) {
    const currentUser = restaurantStore.getCurrentUser();
    if (!currentUser) {
      navigate('/admin/login');
      return null;
    }

    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col md:flex-row antialiased">
        <AdminSidebar currentPath={path} />

        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <AdminNavbar />

          <main className="flex-1">
            {path === '/admin/dashboard' && <AdminOverview />}
            {path === '/admin/reservations' && <ReservationManager />}
            {path === '/admin/tables' && <TableManager />}
            {path === '/admin/add-reservation' && <ManualReservationModal />}
            {path === '/admin/orders' && <OrderManager />}
            {path === '/admin/customers' && <CustomerManager />}
            {path === '/admin/menu' && <MenuManager />}
            {path === '/admin/revenue' && <RevenueView />}
            {path === '/admin/analytics' && <AnalyticsView />}
            {path === '/admin/reports' && <ReportsView />}
            {path === '/admin/restaurant' && <RestaurantSettings />}
            {path === '/admin/staff' && <StaffManager />}
            {path === '/admin/notifications' && <NotificationCenter />}
            {path === '/admin/settings' && <PlatformSettings />}
            
            {/* Fallback default to dashboard */}
            {![
              '/admin/dashboard',
              '/admin/reservations',
              '/admin/tables',
              '/admin/add-reservation',
              '/admin/orders',
              '/admin/customers',
              '/admin/menu',
              '/admin/revenue',
              '/admin/analytics',
              '/admin/reports',
              '/admin/restaurant',
              '/admin/staff',
              '/admin/notifications',
              '/admin/settings'
            ].includes(path) && <AdminOverview />}
          </main>
        </div>
      </div>
    );
  }

  // Parameter matching for dynamic public routes
  const menuMatch = matchRoute('/restaurants/:slug/menu', path);
  const detailMatch = matchRoute('/restaurants/:slug', path);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col antialiased selection:bg-amber-500/20 selection:text-amber-300">
      <PublicNavbar 
        currentPath={path} 
        onOpenLookup={() => setIsLookupModalOpen(true)} 
      />

      <main className="flex-1">
        {path === '/' && <PublicHomePage />}
        {path === '/restaurants' && <RestaurantCatalogPage />}
        {path === '/booking' && <BookingWizard />}
        {path === '/reservation/lookup' && (
          <div className="max-w-2xl mx-auto px-4 py-16">
            <ReservationLookupModal
              isOpen={true}
              onClose={() => navigate('/')}
            />
          </div>
        )}

        {menuMatch && (
          <RestaurantMenuPage slug={menuMatch.slug || 'the-grand-table'} />
        )}

        {!menuMatch && detailMatch && (
          <RestaurantDetailPage slug={detailMatch.slug || 'the-grand-table'} />
        )}

        {/* Fallback */}
        {path !== '/' && 
         path !== '/restaurants' && 
         path !== '/booking' && 
         path !== '/reservation/lookup' && 
         !menuMatch && 
         !detailMatch && (
          <PublicHomePage />
        )}
      </main>

      <PublicFooter onOpenLookup={() => setIsLookupModalOpen(true)} />

      {/* Global Lookup Modal accessible anytime */}
      <ReservationLookupModal
        isOpen={isLookupModalOpen}
        onClose={() => setIsLookupModalOpen(false)}
      />
    </div>
  );
}
