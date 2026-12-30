import { useState } from 'react';
import {
  RESTAURANTS,
  TRENDING_DESSERTS,
  TRENDING_FOODS,
  TRENDING_JUICES,
} from '../data/catalog';
import type { Dish } from '../types';
import { DishCard } from '../components/DishCard';
import { RestaurantCard } from '../components/RestaurantCard';

interface TrendingViewProps {
  cartQuantities: Record<string, number>;
  onAddToCart: (dish: Dish) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onSelectRestaurant: (id: string) => void;
}

type TrendingTab = 'All' | 'Foods' | 'Desserts' | 'Juices' | 'Kitchens';

const TABS: TrendingTab[] = ['All', 'Foods', 'Desserts', 'Juices', 'Kitchens'];

export function TrendingView({
  cartQuantities,
  onAddToCart,
  onUpdateQty,
  onSelectRestaurant,
}: TrendingViewProps) {
  const [tab, setTab] = useState<TrendingTab>('All');

  const showFoods = tab === 'All' || tab === 'Foods';
  const showDesserts = tab === 'All' || tab === 'Desserts';
  const showJuices = tab === 'All' || tab === 'Juices';
  const showKitchens = tab === 'All' || tab === 'Kitchens';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            What&rsquo;s trending now
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Most-ordered dishes, sweet treats, fresh juices, and top-rated kitchens.
          </p>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto"
          role="tablist"
          aria-label="Filter trending sections"
        >
          {TABS.map((item) => {
            const active = tab === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-ink text-white'
                    : 'bg-surface border border-line text-ink-muted hover:text-ink hover:bg-surface-muted'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {showFoods && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink mb-5">
            Top trending foods
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRENDING_FOODS.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                quantity={cartQuantities[dish.id] || 0}
                showRestaurant
                onAdd={onAddToCart}
                onUpdateQty={onUpdateQty}
                onOpenRestaurant={onSelectRestaurant}
              />
            ))}
          </div>
        </section>
      )}

      {showDesserts && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-ink mb-5">
            Popular desserts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRENDING_DESSERTS.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                quantity={cartQuantities[dish.id] || 0}
                showRestaurant
                onAdd={onAddToCart}
                onUpdateQty={onUpdateQty}
                onOpenRestaurant={onSelectRestaurant}
              />
            ))}
          </div>
        </section>
      )}

      {showJuices && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-ink mb-5">
            Fresh juices &amp; coolers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRENDING_JUICES.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                quantity={cartQuantities[dish.id] || 0}
                showRestaurant
                onAdd={onAddToCart}
                onUpdateQty={onUpdateQty}
                onOpenRestaurant={onSelectRestaurant}
              />
            ))}
          </div>
        </section>
      )}

      {showKitchens && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-ink mb-5">
            Top-rated kitchens
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {RESTAURANTS.slice(0, 5).map((r) => (
              <RestaurantCard
                key={r.id}
                restaurant={r}
                onSelect={onSelectRestaurant}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
