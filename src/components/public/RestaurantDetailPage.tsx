import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { MenuItemCard } from './MenuItemCard';
import { navigate } from '../../router';
import { 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Clock, 
  ShieldCheck, 
  Users, 
  Sparkles, 
  Calendar,
  CheckCircle2,
  Car,
  Accessibility,
  Shirt,
  Utensils
} from 'lucide-react';

interface RestaurantDetailPageProps {
  slug: string;
}

export const RestaurantDetailPage: React.FC<RestaurantDetailPageProps> = ({ slug }) => {
  const restaurant = restaurantStore.getRestaurantBySlug(slug);
  const menuItems = restaurantStore.getMenuItems();
  const categories = restaurantStore.getCategories();
  const tables = restaurantStore.getTables().filter(t => t.isActive);

  const [activeCategory, setActiveCategory] = useState<string>(categories[0]?.id || 'cat-starters');
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState<number>(0);

  // Quick booking state
  const [quickDate, setQuickDate] = useState('2026-11-12');
  const [quickTime, setQuickTime] = useState('19:30');
  const [quickGuests, setQuickGuests] = useState(2);

  const handleQuickBook = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/booking?restaurant=${restaurant.slug}&date=${quickDate}&time=${quickTime}&guests=${quickGuests}`);
  };

  const galleryList = [restaurant.coverImage, ...(restaurant.galleryImages || [])];

  return (
    <div className="space-y-16 pb-24">
      
      {/* COVER & HERO HEADER */}
      <div className="relative h-[55vh] min-h-[420px] w-full overflow-hidden bg-neutral-900">
        <img
          src={galleryList[selectedGalleryIdx] || restaurant.coverImage}
          alt={restaurant.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/50 to-transparent" />

        <div className="absolute bottom-8 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-amber-300 font-mono tracking-wider uppercase">
                <span>{restaurant.address.neighborhood}, London</span>
                <span>·</span>
                <span>{restaurant.cuisine}</span>
                <span>·</span>
                <span>{restaurant.priceRange}</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-display font-medium text-neutral-100">
                {restaurant.name}
              </h1>
              <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
                {restaurant.tagline}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-neutral-950/80 backdrop-blur-md p-3 rounded-xl border border-neutral-800 self-start md:self-auto shrink-0">
              <div className="flex items-center gap-1.5 text-amber-400">
                <Star className="w-5 h-5 fill-amber-400" />
                <span className="text-xl font-bold font-mono text-neutral-100">{restaurant.rating}</span>
              </div>
              <div className="text-xs text-neutral-400 pl-2 border-l border-neutral-800">
                <span className="block font-semibold text-neutral-200">Verified Rating</span>
                <span>{restaurant.reviewCount} Dining Reviews</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* GALLERY THUMBNAILS */}
      {galleryList.length > 1 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {galleryList.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedGalleryIdx(idx)}
                className={`relative w-24 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                  selectedGalleryIdx === idx 
                    ? 'border-amber-400 ring-2 ring-amber-400/30' 
                    : 'border-neutral-800 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="Thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MAIN TWO-COLUMN CONTENT & BOOKING SIDEBAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* LEFT 2 COLS: OVERVIEW, FACILITIES, DINING AREAS, MENU */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Description */}
            <div className="space-y-4">
              <h3 className="text-2xl font-display font-medium text-neutral-100">
                About the Dining Sanctuary
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {restaurant.description}
              </p>
            </div>

            {/* Practical Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-neutral-200 block">Address & Valet</span>
                  <span className="text-neutral-400 leading-relaxed">
                    {restaurant.address.street}, {restaurant.address.neighborhood}, {restaurant.address.city} {restaurant.address.postalCode}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-neutral-200 block">Service Hours</span>
                  <span className="text-neutral-400">
                    Tue – Sun: {restaurant.operatingHours.openTime} – {restaurant.operatingHours.closeTime}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Shirt className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-neutral-200 block">Dress Code</span>
                  <span className="text-neutral-400">{restaurant.dressCode}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Car className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-neutral-200 block">Parking & Transit</span>
                  <span className="text-neutral-400">{restaurant.parkingInfo}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <Accessibility className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-neutral-200 block">Accessibility</span>
                  <span className="text-neutral-400">{restaurant.accessibilityInfo}</span>
                </div>
              </div>
            </div>

            {/* Configurable Facilities */}
            <div className="space-y-4">
              <h3 className="text-2xl font-display font-medium text-neutral-100">
                Hospitality Facilities & Amenities
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {restaurant.facilities.map((fac, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{fac}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Dining Areas & Floor Seating Breakdown */}
            <div className="space-y-4" id="tables">
              <h3 className="text-2xl font-display font-medium text-neutral-100">
                Seating Areas & Atmosphere
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {restaurant.diningAreas.map(area => (
                  <div
                    key={area.id}
                    className="p-5 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-semibold text-neutral-100">{area.name}</h4>
                      <span className="text-[11px] font-mono text-amber-400">Cap: {area.capacity}</span>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {area.description}
                    </p>
                    <div className="text-[11px] text-neutral-500 pt-1">
                      {area.indoor ? 'Indoor Climate-Controlled' : 'Heated Outdoor Glass Pergola'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Menu Exploration Section */}
            <div className="space-y-6 pt-4 border-t border-neutral-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-display font-medium text-neutral-100">
                    A la Carte & Tasting Selections
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Explore our kitchen creations with transparent allergen and dietary disclosures.
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/restaurants/${restaurant.slug}/menu`)}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  Full Cellar Menu →
                </button>
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-neutral-800">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      activeCategory === cat.id
                        ? 'bg-amber-400 text-neutral-950 font-semibold'
                        : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Dishes in Category */}
              <div className="grid grid-cols-1 gap-4">
                {menuItems
                  .filter(m => m.categoryId === activeCategory && m.isAvailable)
                  .map(dish => (
                    <MenuItemCard
                      key={dish.id}
                      item={dish}
                      onPreOrderToggle={() => navigate(`/booking?restaurant=${restaurant.slug}`)}
                    />
                  ))}
              </div>
            </div>

          </div>

          {/* RIGHT COL: PROMINENT RESERVATION WIDGET & MAP EMBED */}
          <div className="space-y-6">
            
            {/* Booking Card */}
            <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 sticky top-28 shadow-xl space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-semibold">
                  Direct Table Guarantee
                </span>
                <h3 className="text-xl font-display font-medium text-neutral-100">
                  Reserve at {restaurant.name}
                </h3>
                <p className="text-xs text-neutral-400">
                  Instant confirmation with live table selection and optional meal pre-ordering.
                </p>
              </div>

              <form onSubmit={handleQuickBook} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Date
                  </label>
                  <input
                    type="date"
                    value={quickDate}
                    onChange={(e) => setQuickDate(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2.5 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Time Slot
                  </label>
                  <select
                    value={quickTime}
                    onChange={(e) => setQuickTime(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2.5 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                  >
                    <option value="12:30">12:30 (Lunch)</option>
                    <option value="13:00">13:00 (Lunch)</option>
                    <option value="18:00">18:00 (Dinner)</option>
                    <option value="19:00">19:00 (Dinner)</option>
                    <option value="19:30">19:30 (Dinner)</option>
                    <option value="20:00">20:00 (Dinner)</option>
                    <option value="20:30">20:30 (Dinner)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Number of Guests
                  </label>
                  <select
                    value={quickGuests}
                    onChange={(e) => setQuickGuests(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2.5 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(n => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 font-bold text-xs rounded-lg transition-all shadow-lg shadow-amber-500/15 flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Select Table & Proceed</span>
                </button>
              </form>

              <div className="pt-4 border-t border-neutral-800 space-y-2 text-[11px] text-neutral-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>No prepayment needed for standard dining</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Free cancellation up to 6 hours prior</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Floor plan table view supported</span>
                </div>
              </div>

              {/* Contact section */}
              <div className="pt-4 border-t border-neutral-800 space-y-1 text-xs text-neutral-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-mono">{restaurant.contact.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-amber-500" />
                  <span>{restaurant.contact.email}</span>
                </div>
              </div>
            </div>

            {/* Stylized Map View Section */}
            <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-200">
                <span>Mayfair Location</span>
                <span className="text-amber-400 font-mono text-[11px]">W1J 5AW</span>
              </div>
              <div className="h-40 rounded-xl bg-neutral-950 border border-neutral-800 relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="text-center relative z-10 space-y-1">
                  <MapPin className="w-6 h-6 text-amber-400 mx-auto animate-bounce" />
                  <span className="text-xs font-semibold text-neutral-200 block">Berkeley Square</span>
                  <span className="text-[10px] text-neutral-500 block">Mayfair, Central London</span>
                </div>
              </div>
              <p className="text-[11px] text-neutral-400">
                Green Park (5 min walk), Bond Street (7 min walk). Valet parking available on arrival.
              </p>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
