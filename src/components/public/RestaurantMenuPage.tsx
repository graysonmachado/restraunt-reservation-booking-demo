import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { MenuItemCard } from './MenuItemCard';
import { navigate } from '../../router';
import { ArrowLeft, Calendar, Sparkles, Filter } from 'lucide-react';

interface RestaurantMenuPageProps {
  slug: string;
}

export const RestaurantMenuPage: React.FC<RestaurantMenuPageProps> = ({ slug }) => {
  const restaurant = restaurantStore.getRestaurantBySlug(slug);
  const menuItems = restaurantStore.getMenuItems();
  const categories = restaurantStore.getCategories();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dietaryFilter, setDietaryFilter] = useState<string>('all');

  const filteredItems = menuItems.filter(item => {
    if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) return false;
    if (dietaryFilter !== 'all' && !item.dietary.includes(dietaryFilter as any)) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 pb-24">
      
      {/* Top Breadcrumb & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <button
            onClick={() => navigate(`/restaurants/${restaurant.slug}`)}
            className="text-xs text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1.5 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {restaurant.name}</span>
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-medium text-neutral-100">
            Gastronomy & Tasting Menu
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Seasonally curated British produce transformed with French culinary techniques.
          </p>
        </div>

        <button
          onClick={() => navigate(`/booking?restaurant=${restaurant.slug}`)}
          className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Calendar className="w-4 h-4" />
          <span>Reserve Table with Pre-Order</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-amber-400 text-neutral-950 font-semibold'
                : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            All Courses ({menuItems.length})
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === c.id
                  ? 'bg-amber-400 text-neutral-950 font-semibold'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Dietary Filter Segment */}
        <div className="flex items-center gap-2 shrink-0 text-xs">
          <span className="text-neutral-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Dietary:</span>
          </span>
          <select
            value={dietaryFilter}
            onChange={(e) => setDietaryFilter(e.target.value)}
            className="bg-neutral-900 border border-neutral-700 px-2.5 py-1.5 rounded-lg text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Diets</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Plant-Based</option>
            <option value="gluten_free">Gluten-Free</option>
            <option value="halal">Halal Certified</option>
            <option value="chef_signature">Chef's Signature</option>
          </select>
        </div>
      </div>

      {/* Dishes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredItems.map(dish => (
          <MenuItemCard
            key={dish.id}
            item={dish}
            onPreOrderToggle={() => navigate(`/booking?restaurant=${restaurant.slug}`)}
          />
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="p-12 text-center rounded-2xl bg-neutral-900/40 border border-neutral-800 text-neutral-400 text-xs space-y-2">
          <p>No dishes match the selected category and dietary filters.</p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setDietaryFilter('all');
            }}
            className="text-amber-400 underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Sommelier & Dietary Disclaimer */}
      <div className="p-6 rounded-2xl bg-neutral-900/40 border border-neutral-800 text-xs text-neutral-400 space-y-2">
        <h4 className="font-semibold text-neutral-200">Executive Chef & Sommelier Notes</h4>
        <p className="leading-relaxed">
          Please notify our reservations team of any severe allergies or dietary preferences during booking. An optional 12.5% discretionary service charge will be added to your bill. All beef is grass-fed Hereford dry-aged in salt chambers.
        </p>
      </div>

    </div>
  );
};
