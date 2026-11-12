import React from 'react';
import { Restaurant } from '../../types';
import { navigate } from '../../router';
import { Star, MapPin, Calendar, Clock, ArrowRight } from 'lucide-react';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  return (
    <div className="flex flex-col bg-neutral-900/50 rounded-xl border border-neutral-800/80 overflow-hidden hover:border-amber-500/40 transition-all duration-300 group">
      {/* Cover Image */}
      <div className="relative h-56 w-full overflow-hidden bg-neutral-800">
        <img
          src={restaurant.coverImage}
          alt={restaurant.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
        
        {/* Unboxed top metadata overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs text-white">
          <span className="font-semibold tracking-wide uppercase text-[11px] bg-neutral-950/80 backdrop-blur-md px-2.5 py-1 rounded">
            {restaurant.address.neighborhood}
          </span>
          <div className="flex items-center gap-1 bg-neutral-950/80 backdrop-blur-md px-2.5 py-1 rounded text-amber-300">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-mono font-medium">{restaurant.rating}</span>
            <span className="text-neutral-400 text-[10px]">({restaurant.reviewCount})</span>
          </div>
        </div>

        {/* Bottom image overlay info */}
        <div className="absolute bottom-3 left-4 right-4">
          <div className="text-xs text-amber-300/90 font-medium">
            {restaurant.cuisine} · {restaurant.priceRange}
          </div>
          <h3 className="text-xl font-display font-medium text-neutral-100 group-hover:text-amber-200 transition-colors">
            {restaurant.name}
          </h3>
        </div>
      </div>

      {/* Body content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2">
          {restaurant.description}
        </p>

        {/* Key details */}
        <div className="space-y-1.5 text-xs text-neutral-400 pt-2 border-t border-neutral-800/80">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">{restaurant.address.street}, {restaurant.address.city}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>Open today: {restaurant.operatingHours.openTime} – {restaurant.operatingHours.closeTime}</span>
          </div>
        </div>

        {/* Facilities text list */}
        <div className="text-[11px] text-neutral-500 truncate">
          {restaurant.facilities.slice(0, 3).join(' · ')}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            onClick={() => navigate(`/restaurants/${restaurant.slug}`)}
            className="py-2 px-3 text-xs font-medium text-neutral-200 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors text-center cursor-pointer"
          >
            Explore Profile
          </button>
          <button
            onClick={() => navigate(`/booking?restaurant=${restaurant.slug}`)}
            className="py-2 px-3 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book Table</span>
          </button>
        </div>
      </div>
    </div>
  );
};
