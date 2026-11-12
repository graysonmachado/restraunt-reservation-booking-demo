import React, { useState } from 'react';
import { navigate } from '../../router';
import { Menu, X, Calendar, Search, ShieldCheck } from 'lucide-react';

interface PublicNavbarProps {
  currentPath: string;
  onOpenLookup?: () => void;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({ currentPath, onOpenLookup }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-20">
          
          {/* Zone 1: Brand Wordmark (Single text element in luxury display serif) */}
          <a
            href="#/"
            className="text-2xl sm:text-3xl font-display font-medium tracking-tight text-neutral-100 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span>The Grand Table</span>
            <span className="text-[11px] font-sans font-normal tracking-widest text-amber-500/80 uppercase px-2 py-0.5 rounded border border-amber-500/20 hidden sm:inline-block">
              Mayfair
            </span>
          </a>

          {/* Zone 2: 4-5 Concise Single-line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-300">
            <a
              href="#/"
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                currentPath === '/' ? 'text-amber-300' : ''
              }`}
            >
              Experience
            </a>
            <a
              href="#/restaurants"
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                currentPath === '/restaurants' ? 'text-amber-300' : ''
              }`}
            >
              Restaurants
            </a>
            <a
              href="#/restaurants/the-grand-table/menu"
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                currentPath.includes('/menu') ? 'text-amber-300' : ''
              }`}
            >
              Gastronomy Menu
            </a>
            <button
              onClick={onOpenLookup}
              className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 text-neutral-300 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 opacity-70" />
              <span>Find Booking</span>
            </button>
            <a
              href="#/admin/login"
              className="text-neutral-500 hover:text-neutral-300 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 text-xs"
              title="Access Private Restaurant Management Portal"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500/70" />
              <span>Staff Portal</span>
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action (Reserve a Table CTA) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('/booking')}
              className="px-5 py-2.5 text-sm font-medium text-neutral-950 bg-gradient-to-r from-amber-400 to-amber-500 rounded-lg hover:from-amber-300 hover:to-amber-400 transition-all shadow-lg shadow-amber-500/10 flex items-center gap-2 font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Reserve a Table</span>
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-neutral-400 hover:text-neutral-100 rounded-lg"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-neutral-800 bg-neutral-950 px-4 pt-2 pb-6 space-y-3">
          <a
            href="#/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-neutral-200 hover:text-amber-400 font-medium"
          >
            Experience & Atmosphere
          </a>
          <a
            href="#/restaurants"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-neutral-200 hover:text-amber-400 font-medium"
          >
            All Restaurants
          </a>
          <a
            href="#/restaurants/the-grand-table/menu"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-neutral-200 hover:text-amber-400 font-medium"
          >
            Menu & Wine Cellar
          </a>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenLookup?.();
            }}
            className="w-full text-left py-2 text-sm text-neutral-200 hover:text-amber-400 font-medium flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-amber-500" />
            <span>Find Existing Reservation</span>
          </button>
          <a
            href="#/admin/login"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-xs text-amber-400/80 hover:text-amber-300 font-mono border-t border-neutral-800/80 pt-3"
          >
            Staff & Manager Login (demo@restaurant.com / 1234)
          </a>
        </div>
      )}
    </header>
  );
};
