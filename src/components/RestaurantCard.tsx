import { ArrowRight, Star } from 'lucide-react';
import type { Restaurant } from '../types';
import { FoodImage } from './FoodImage';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onSelect: (id: string) => void;
}

export function RestaurantCard({ restaurant, onSelect }: RestaurantCardProps) {
  return (
    <article
      onClick={() => onSelect(restaurant.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(restaurant.id);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View menu for ${restaurant.name}`}
      className="group bg-surface rounded-xl border border-line overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="aspect-[16/10] w-full bg-surface-muted overflow-hidden">
        <FoodImage
          src={restaurant.image}
          alt={restaurant.name}
          fallbackLabel={restaurant.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="truncate">
            {restaurant.city}
            {restaurant.isNew && ' · New arrival'}
            {restaurant.vegOnly && ' · Pure veg'}
          </span>
          <span className="inline-flex items-center gap-1 text-ink font-semibold tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-2 font-display text-xl font-semibold text-ink leading-snug group-hover:text-accent transition-colors">
          {restaurant.name}
        </h3>

        <p className="mt-1 text-sm text-ink-muted truncate">
          {restaurant.cuisines.join(' · ')}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-line/70 text-xs text-ink-muted tabular-nums">
          <span>
            {restaurant.deliveryTime} · ₹{restaurant.costForTwo} for two
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-accent whitespace-nowrap shrink-0">
            Menu
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}
