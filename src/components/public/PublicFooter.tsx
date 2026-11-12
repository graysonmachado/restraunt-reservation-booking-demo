import React from 'react';
import { navigate } from '../../router';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Wine, Sparkles } from 'lucide-react';

interface PublicFooterProps {
  onOpenLookup?: () => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ onOpenLookup }) => {
  return (
    <footer className="bg-neutral-950 border-t border-neutral-900 text-neutral-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Col 1: Identity */}
          <div className="space-y-4">
            <span className="text-2xl font-display font-medium text-neutral-100 block tracking-tight">
              The Grand Table
            </span>
            <p className="text-xs leading-relaxed text-neutral-400">
              Modern European gastronomy and historic cellar collections located on Berkeley Square, Mayfair. Built on culinary precision, seasonal harvests, and gracious hospitality.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-400/90 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Michelin Guide Featured 2026</span>
            </div>
          </div>

          {/* Col 2: Hours & Location */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-neutral-200">
              Mayfair Sanctuary
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>42 Berkeley Square, Mayfair, London W1J 5AW</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Tue – Sun: 12:00 PM – 11:00 PM (Mon Closed)</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <span>+44 20 7946 0912</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <span>reservations@thegrandtable.co.uk</span>
              </div>
            </div>
          </div>

          {/* Col 3: Dining Experiences & Navigation */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-neutral-200">
              Guest Experiences
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#/restaurants/the-grand-table" className="hover:text-amber-300 transition-colors">
                  The Grand Dining Hall
                </a>
              </li>
              <li>
                <a href="#/restaurants/the-grand-table" className="hover:text-amber-300 transition-colors">
                  Heated Garden Terrace
                </a>
              </li>
              <li>
                <a href="#/restaurants/the-grand-table" className="hover:text-amber-300 transition-colors">
                  The 3,000-Bottle Cellar Suite
                </a>
              </li>
              <li>
                <a href="#/restaurants/the-grand-table" className="hover:text-amber-300 transition-colors">
                  Chef Montgomery's Counter
                </a>
              </li>
              <li>
                <a href="#/restaurants/the-grand-table/menu" className="hover:text-amber-300 transition-colors">
                  Wine Pairings & Caviar Service
                </a>
              </li>
              <li>
                <button 
                  onClick={onOpenLookup} 
                  className="hover:text-amber-300 transition-colors text-left flex items-center gap-1.5 cursor-pointer text-amber-400"
                >
                  Lookup or Cancel Reservation
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform Architecture & Staff Portal */}
          <div className="space-y-3 p-4 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <div className="flex items-center gap-2 text-neutral-200 font-semibold text-xs">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>TableCraft SaaS System</span>
            </div>
            <p className="text-[11px] leading-relaxed text-neutral-400">
              Demonstration deployment of TableCraft's restaurant management engine.
            </p>
            <div className="pt-2 border-t border-neutral-800 space-y-1.5 text-[11px]">
              <div className="text-neutral-400 font-mono">
                Staff Email: <span className="text-amber-300">demo@restaurant.com</span>
              </div>
              <div className="text-neutral-400 font-mono">
                Password: <span className="text-amber-300">1234</span>
              </div>
              <button
                onClick={() => navigate('/admin/login')}
                className="w-full mt-2 py-2 px-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded text-xs font-medium transition-colors text-center block cursor-pointer"
              >
                Launch Private Admin Dashboard →
              </button>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>
            © {new Date().getFullYear()} The Grand Table & TableCraft SaaS Platform. All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span>Valet Parking</span>
            <span>·</span>
            <span>Smart Elegant Dress</span>
            <span>·</span>
            <span>Step-Free Access</span>
            <span>·</span>
            <a href="#/admin/login" className="text-amber-500 hover:underline">
              Operator Console
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
