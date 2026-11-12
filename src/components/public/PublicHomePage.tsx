import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { RestaurantCard } from './RestaurantCard';
import { MenuItemCard } from './MenuItemCard';
import { navigate } from '../../router';
import { 
  Calendar, 
  Search, 
  Users, 
  Clock, 
  MapPin, 
  Star, 
  Wine, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export const PublicHomePage: React.FC = () => {
  const restaurant = restaurantStore.getRestaurant();
  const sisterRestaurants = restaurantStore.getSisterRestaurants();
  const menuItems = restaurantStore.getMenuItems();
  
  // Hero Quick Search Widget State
  const [searchDate, setSearchDate] = useState('2026-11-12');
  const [searchTime, setSearchTime] = useState('19:30');
  const [searchGuests, setSearchGuests] = useState(2);
  const [searchArea, setSearchArea] = useState('any');

  const featuredDishes = menuItems.filter(m => m.isPopular).slice(0, 4);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/booking?date=${searchDate}&time=${searchTime}&guests=${searchGuests}&area=${searchArea}`);
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-8 pb-16 overflow-hidden">
        {/* Background Image with Gradient Scrim */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=2000&q=85"
            alt="The Grand Table Mayfair Interior"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-105 animate-fade-in"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-neutral-950/40" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          
          {/* Quiet Unboxed Kicker */}
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-amber-300 uppercase">
            <span>Mayfair, London</span>
            <span aria-hidden="true">·</span>
            <span>Est. 2018</span>
            <span aria-hidden="true">·</span>
            <span>Contemporary European Haute Cuisine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-medium text-neutral-100 tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Culinary Precision Meets Architectural Grandeur.
          </h1>

          <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto leading-relaxed">
            Experience Michelin-pedigreed dining by Executive Chef Julian Montgomery. Real-time table selection, sommelier cellar flights, and bespoke private salon dining.
          </p>

          {/* Quick Booking Widget Strip */}
          <div className="max-w-3xl mx-auto mt-6 p-4 sm:p-5 rounded-2xl bg-neutral-950/90 backdrop-blur-md border border-neutral-800 shadow-2xl">
            <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              
              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
                  Date
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 absolute left-2.5 top-3 text-neutral-500" />
                  <input
                    type="date"
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 pl-8 pr-2 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
                  Time Slot
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 absolute left-2.5 top-3 text-neutral-500" />
                  <select
                    value={searchTime}
                    onChange={(e) => setSearchTime(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 pl-8 pr-2 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                  >
                    <option value="12:30">12:30 (Lunch)</option>
                    <option value="13:00">13:00 (Lunch)</option>
                    <option value="18:30">18:30 (Dinner)</option>
                    <option value="19:00">19:00 (Dinner)</option>
                    <option value="19:30">19:30 (Dinner)</option>
                    <option value="20:00">20:00 (Dinner)</option>
                    <option value="20:30">20:30 (Dinner)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
                  Guests
                </label>
                <div className="relative">
                  <Users className="w-3.5 h-3.5 absolute left-2.5 top-3 text-neutral-500" />
                  <select
                    value={searchGuests}
                    onChange={(e) => setSearchGuests(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-700 pl-8 pr-2 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                  >
                    <option value={1}>1 Guest</option>
                    <option value={2}>2 Guests</option>
                    <option value={3}>3 Guests</option>
                    <option value={4}>4 Guests</option>
                    <option value={5}>5 Guests</option>
                    <option value={6}>6 Guests</option>
                    <option value={8}>8 Guests</option>
                    <option value={10}>10+ Guests</option>
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Find Available Table</span>
                </button>
              </div>

            </form>
          </div>

          {/* Social Proof Strip */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-neutral-400">
            <span className="flex items-center gap-1.5 text-neutral-200">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <strong className="font-mono">4.9 / 5.0</strong> (486 Verified Dining Reviews)
            </span>
            <span aria-hidden="true" className="text-neutral-700">|</span>
            <span>No Booking Fees</span>
            <span aria-hidden="true" className="text-neutral-700">|</span>
            <span>Instant Confirmation</span>
            <span aria-hidden="true" className="text-neutral-700">|</span>
            <span>Optional Kitchen Pre-Ordering</span>
          </div>

        </div>
      </section>

      {/* FLAGSHIP RESTAURANT SPOTLIGHT & DINING AREAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
              Four Distinctive Sanctuaries
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-medium text-neutral-100">
              Atmosphere Crafted for Every Occasion
            </h2>
          </div>
          <button
            onClick={() => navigate('/booking')}
            className="text-xs font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors self-start md:self-auto cursor-pointer"
          >
            <span>View Live Seating Inventory</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {restaurant.diningAreas.map((area, idx) => (
            <div
              key={area.id}
              className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800/80 hover:border-neutral-700 transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className="text-xs font-mono text-amber-400 font-semibold block">
                  0{idx + 1}
                </span>
                <h3 className="text-xl font-display font-medium text-neutral-100">
                  {area.name}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {area.description}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-400">
                <span>{area.indoor ? 'Indoor Salon' : 'Outdoor Pergola'}</span>
                <span className="font-mono text-neutral-300">Capacity: {area.capacity}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED RESTAURANT CATALOG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
            Curated Dining Collection
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-medium text-neutral-100">
            Explore Handcrafted Culinary Destinations
          </h2>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Reserve at premier culinary establishments powered by the TableCraft reservation architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sisterRestaurants.slice(0, 3).map(r => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>

        <div className="text-center pt-4">
          <button
            onClick={() => navigate('/restaurants')}
            className="px-6 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>View All Partner Restaurants</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </button>
        </div>
      </section>

      {/* SIGNATURE CULINARY CREATIONS & PRE-ORDER SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
              Chef Montgomery's Repertoire
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-medium text-neutral-100">
              Signature Gastronomy Preview
            </h2>
            <p className="text-xs text-neutral-400 max-w-xl">
              Guests may optionally pre-order these creations during booking so our kitchen prepares them fresh for your arrival.
            </p>
          </div>
          <button
            onClick={() => navigate('/restaurants/the-grand-table/menu')}
            className="text-xs font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Full Tasting & Cellar Menu</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredDishes.map(dish => (
            <MenuItemCard 
              key={dish.id} 
              item={dish}
              onPreOrderToggle={() => navigate('/booking')}
            />
          ))}
        </div>
      </section>

      {/* GUEST REVIEWS & ACCREDITATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                Verified Guest Impressions
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100 mt-1">
                Celebrated by Critics & Discerning Diners
              </h3>
            </div>
            <div className="flex items-center gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className="w-5 h-5 fill-amber-400" />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-neutral-800/80">
            <div className="space-y-3">
              <p className="text-xs text-neutral-300 italic leading-relaxed">
                "The Chateaubriand carved tableside with Périgord truffle velouté was revelatory. Reserving with table selection gave us Table M3 facing Berkeley Square seamlessly."
              </p>
              <div className="text-xs">
                <span className="font-semibold text-neutral-200 block">Lord Alistair Sterling</span>
                <span className="text-neutral-500">Regular Mayfair Patron</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-neutral-300 italic leading-relaxed">
                "Pre-ordering our dishes online meant zero waiting with our corporate party. Sommelier Luc guided our Burgundy flight with encyclopedic poise."
              </p>
              <div className="text-xs">
                <span className="font-semibold text-neutral-200 block">Victoria Finch</span>
                <span className="text-neutral-500">Mayfair Gallery Director</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-neutral-300 italic leading-relaxed">
                "The heated Garden Terrace under olive boughs is London's best-kept dining secret. Clean booking verification with zero password hassle."
              </p>
              <div className="text-xs">
                <span className="font-semibold text-neutral-200 block">Sophie Bennett</span>
                <span className="text-neutral-500">Vogue Lifestyle Critic</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL INVITATION CTA */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
        <h2 className="text-3xl sm:text-4xl font-display font-medium text-neutral-100">
          Reserve Your Table at The Grand Table
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto leading-relaxed">
          Open Tuesday through Sunday for lunch and evening gastronomy. Valet parking, allergen coordination, and bespoke sommelier pairings.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => navigate('/booking')}
            className="px-8 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 font-bold text-sm rounded-lg transition-all shadow-xl shadow-amber-500/15 cursor-pointer"
          >
            Proceed to Reservation System
          </button>
          <button
            onClick={() => navigate('/restaurants/the-grand-table/menu')}
            className="px-6 py-3.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            Explore Tasting Menu
          </button>
        </div>
      </section>

    </div>
  );
};
