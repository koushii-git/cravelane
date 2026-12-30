import { ArrowRight, Star } from 'lucide-react';
import type { Restaurant } from '../types';
import { FoodImage } from './FoodImage';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onSelect: (restaurant: Restaurant) => void;
}

export function RestaurantCard({ restaurant, onSelect }: RestaurantCardProps) {
  const locationText = restaurant.locality
    ? `${restaurant.locality}, ${restaurant.city}`
    : restaurant.city;

  const metaParts: string[] = [];
  if (restaurant.costForTwo > 0) {
    metaParts.push(`₹${restaurant.costForTwo} for two`);
  } else if (restaurant.kindLabel) {
    metaParts.push(restaurant.kindLabel);
  }
  if (restaurant.menuItemsCount && restaurant.menuItemsCount > 0) {
    metaParts.push(`${restaurant.menuItemsCount} items`);
  } else if (!restaurant.isLiveApi) {
    metaParts.push(restaurant.deliveryTime);
  }

  return (
    <article
      onClick={() => onSelect(restaurant)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(restaurant);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View menu for ${restaurant.name}`}
      className="group bg-surface rounded-xl border border-line overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="relative aspect-[16/10] w-full bg-surface-muted overflow-hidden">
        <FoodImage
          src={restaurant.image}
          alt={restaurant.name}
          fallbackLabel={restaurant.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {typeof restaurant.openNow === 'boolean' && (
          <span
            className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${
              restaurant.openNow
                ? 'bg-emerald-700/95 text-white'
                : 'bg-ink/80 text-white'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                restaurant.openNow ? 'bg-emerald-300' : 'bg-zinc-400'
              }`}
              aria-hidden="true"
            />
            {restaurant.openNow ? 'Open now' : 'Closed'}
          </span>
        )}
        {restaurant.vegOnly && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-emerald-800 border border-emerald-200 shadow-sm">
            Pure veg
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="truncate">
            {locationText}
            {restaurant.isNew && ' · New arrival'}
          </span>
          {restaurant.rating > 0 ? (
            <span className="inline-flex items-center gap-1 text-ink font-semibold tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              {restaurant.rating.toFixed(1)}
              {restaurant.reviewCount > 0 && (
                <span className="font-normal text-ink-muted">
                  ({restaurant.reviewCount.toLocaleString('en-IN')})
                </span>
              )}
            </span>
          ) : (
            <span className="text-[11px] text-ink-muted shrink-0">Unrated</span>
          )}
        </div>

        <h3 className="mt-2 font-display text-xl font-semibold text-ink leading-snug group-hover:text-accent transition-colors line-clamp-1">
          {restaurant.name}
        </h3>

        <p className="mt-1 text-sm text-ink-muted truncate">
          {restaurant.cuisines.join(' · ')}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-line/70 text-xs text-ink-muted tabular-nums">
          <span className="truncate">{metaParts.join(' · ') || restaurant.deliveryTime}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-accent whitespace-nowrap shrink-0">
            {restaurant.isLiveApi ? 'View' : 'Menu'}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}
