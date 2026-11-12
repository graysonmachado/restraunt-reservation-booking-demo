import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { RestaurantCard } from './RestaurantCard';
import { Search, MapPin, Sparkles } from 'lucide-react';

export const RestaurantCatalogPage: React.FC = () => {
  const restaurants = restaurantStore.getSisterRestaurants();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('all');

  const neighborhoods = ['all', ...Array.from(new Set(restaurants.map(r => r.address.neighborhood)))];

  const filtered = restaurants.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          r.cuisine.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          r.address.neighborhood.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesHood = selectedNeighborhood === 'all' || r.address.neighborhood === selectedNeighborhood;
    return matchesSearch && matchesHood;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 pb-24">
      
      {/* Header */}
      <div className="max-w-2xl space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
          The Dining Collection
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-medium text-neutral-100">
          Discover Extraordinary Hospitality
        </h1>
        <p className="text-xs text-neutral-400 leading-relaxed">
          From Mayfair Michelin-starred gastronomy to Soho brasseries and high-altitude sky lounges, reserve your table directly with live seating availability.
        </p>
      </div>

      {/* Search and Neighborhood Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by cuisine, name, or area..."
            className="w-full bg-neutral-950 border border-neutral-700 pl-9 pr-3 py-2 rounded-lg text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs text-neutral-500 shrink-0">Neighborhood:</span>
          {neighborhoods.map(hood => (
            <button
              key={hood}
              onClick={() => setSelectedNeighborhood(hood)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors cursor-pointer ${
                selectedNeighborhood === hood
                  ? 'bg-amber-400 text-neutral-950 font-semibold'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
              }`}
            >
              {hood === 'all' ? 'All Locations' : hood}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map(r => (
          <RestaurantCard key={r.id} restaurant={r} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="p-12 text-center rounded-2xl bg-neutral-900/40 border border-neutral-800 text-neutral-400 text-xs">
          No restaurants found matching your criteria. Try adjusting your search term.
        </div>
      )}

    </div>
  );
};
