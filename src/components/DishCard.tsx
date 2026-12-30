import { Minus, Plus, Star } from 'lucide-react';
import type { Dish } from '../types';
import { FoodImage } from './FoodImage';

interface DishCardProps {
  dish: Dish;
  quantity: number;
  showRestaurant?: boolean;
  onAdd: (dish: Dish) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onOpenRestaurant?: (restaurantId: string) => void;
}

export function DishCard({
  dish,
  quantity,
  showRestaurant = false,
  onAdd,
  onUpdateQty,
  onOpenRestaurant,
}: DishCardProps) {
  return (
    <article className="bg-surface rounded-xl border border-line overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <div className="aspect-[4/3] w-full bg-surface-muted overflow-hidden">
        <FoodImage
          src={dish.image}
          fallbackSrc={dish.fallbackImage}
          alt={dish.name}
          fallbackLabel={dish.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-sm border inline-flex items-center justify-center shrink-0 ${
                dish.veg ? 'border-emerald-700' : 'border-red-700'
              }`}
              aria-hidden="true"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  dish.veg ? 'bg-emerald-700' : 'bg-red-700'
                }`}
              />
            </span>
            <span>{dish.veg ? 'Veg' : 'Non-veg'}</span>
            {dish.bestseller && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-accent font-medium">Bestseller</span>
              </>
            )}
          </span>
          <span className="inline-flex items-center gap-1 text-ink font-medium tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            {dish.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-2 font-display text-base font-semibold text-ink leading-snug">
          {dish.name}
        </h3>

        {showRestaurant && onOpenRestaurant && (
          <button
            type="button"
            onClick={() => onOpenRestaurant(dish.restaurantId)}
            className="mt-0.5 text-left text-xs font-medium text-ink-muted hover:text-accent transition-colors line-clamp-1 w-fit"
          >
            {dish.restaurantName}
            {dish.locality ? ` · ${dish.locality}` : ''}
          </button>
        )}

        <p className="mt-1.5 text-sm text-ink-muted leading-relaxed line-clamp-2">
          {dish.description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <span className="text-base font-semibold text-ink tabular-nums">
            ₹{dish.price}
          </span>

          {quantity === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(dish)}
              className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-accent border border-accent/40 bg-accent-soft/60 hover:bg-accent hover:text-white hover:border-accent rounded-lg transition-colors whitespace-nowrap shrink-0"
              aria-label={`Add ${dish.name} to cart`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add
            </button>
          ) : (
            <div
              className="inline-flex items-center rounded-lg border border-accent bg-accent text-white overflow-hidden shrink-0"
              role="group"
              aria-label={`Quantity for ${dish.name}`}
            >
              <button
                type="button"
                onClick={() => onUpdateQty(dish.id, -1)}
                className="w-8 h-8 inline-flex items-center justify-center hover:bg-accent-hover transition-colors"
                aria-label={`Decrease quantity of ${dish.name}`}
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="w-7 text-center text-xs font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQty(dish.id, 1)}
                className="w-8 h-8 inline-flex items-center justify-center hover:bg-accent-hover transition-colors"
                aria-label={`Increase quantity of ${dish.name}`}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
