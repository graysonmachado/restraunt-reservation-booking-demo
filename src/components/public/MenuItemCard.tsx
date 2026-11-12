import React from 'react';
import { MenuItem } from '../../types';
import { Plus, Check } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItem;
  onPreOrderToggle?: (item: MenuItem) => void;
  isPreOrdered?: boolean;
  preOrderQuantity?: number;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({
  item,
  onPreOrderToggle,
  isPreOrdered = false,
  preOrderQuantity = 0
}) => {
  const dietaryLabels: Record<string, string> = {
    vegetarian: 'Vegetarian',
    vegan: 'Plant-Based',
    gluten_free: 'Gluten-Free',
    halal: 'Halal Certified',
    chef_signature: "Chef's Signature"
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/80 hover:border-neutral-700/80 transition-all group">
      {/* Photo with fallback */}
      <div className="w-full sm:w-36 h-36 shrink-0 relative rounded-lg overflow-hidden bg-neutral-800">
        <img
          src={item.imageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-neutral-800 -z-10 flex items-center justify-center text-xs text-neutral-500">
          Culinary Art
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Unboxed clean metadata text with · separator */}
          <div className="flex items-center gap-2 text-xs text-amber-400/80 font-medium mb-1">
            <span>{item.categoryName}</span>
            {item.dietary.map((d, i) => (
              <React.Fragment key={i}>
                <span aria-hidden="true" className="text-neutral-600">·</span>
                <span>{dietaryLabels[d] || d}</span>
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-start justify-between gap-3">
            <h4 className="text-lg font-semibold text-neutral-100 group-hover:text-amber-200 transition-colors">
              {item.name}
            </h4>
            <span className="font-mono tabular-nums text-base font-semibold text-amber-400 shrink-0">
              {item.currency}{item.price}
            </span>
          </div>

          <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed line-clamp-2">
            {item.description}
          </p>

          {item.allergens && item.allergens.length > 0 && (
            <p className="text-[11px] text-neutral-500 mt-2">
              Allergens: {item.allergens.join(', ')}
            </p>
          )}
        </div>

        {/* Action Button for Pre-ordering */}
        {onPreOrderToggle && item.isAvailable && (
          <div className="mt-3 pt-3 border-t border-neutral-800/60 flex items-center justify-between">
            <span className="text-xs text-neutral-400">
              {isPreOrdered ? (
                <span className="text-amber-400 font-medium">Added to booking ({preOrderQuantity}x)</span>
              ) : (
                'Optional Pre-Order for table arrival'
              )}
            </span>
            <button
              onClick={() => onPreOrderToggle(item)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                isPreOrdered 
                  ? 'bg-amber-400 text-neutral-950 hover:bg-amber-300' 
                  : 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700'
              }`}
            >
              {isPreOrdered ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Pre-Order</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
