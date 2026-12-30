import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Clock, Loader2, Search, ShieldCheck, Tag } from 'lucide-react';
import {
  FEATURE_HIGHLIGHTS,
  HERO_IMAGE,
  RESTAURANTS,
  getAllDishes,
} from '../data/catalog';
import {
  buildRestaurantStubFromDish,
  fetchChennaiDishes,
  fetchChennaiPlaceInfo,
  fetchChennaiRestaurants,
} from '../services/chennaiApi';
import type { Dish, Restaurant, RestaurantCategory, RouteView } from '../types';
import { FoodImage } from '../components/FoodImage';
import { RestaurantCard } from '../components/RestaurantCard';

interface HomeViewProps {
  onNavigate: (view: RouteView, preset?: RestaurantCategory) => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onApplyCoupon: (code: string) => void;
  appliedCoupon: string | null;
}

export function HomeView({
  onNavigate,
  onSelectRestaurant,
  onApplyCoupon,
  appliedCoupon,
}: HomeViewProps) {
  const [query, setQuery] = useState('');
  const [liveChennai, setLiveChennai] = useState<Restaurant[]>([]);
  const [chennaiCount, setChennaiCount] = useState<number | null>(null);
  const [liveSearchResults, setLiveSearchResults] = useState<Restaurant[]>([]);
  const [liveDishResults, setLiveDishResults] = useState<Dish[]>([]);
  const [searchingLive, setSearchingLive] = useState(false);
  const allDishes = useMemo(() => getAllDishes(), []);

  useEffect(() => {
    const controller = new AbortController();
    fetchChennaiPlaceInfo(controller.signal)
      .then((info) => setChennaiCount(info.count))
      .catch(() => {});
    fetchChennaiRestaurants({
      kind: 'restaurant',
      limit: 6,
      offset: 0,
      signal: controller.signal,
    })
      .then((res) => setLiveChennai(res.restaurants))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setLiveSearchResults([]);
      setLiveDishResults([]);
      setSearchingLive(false);
      return;
    }
    const controller = new AbortController();
    setSearchingLive(true);
    const timer = window.setTimeout(() => {
      Promise.all([
        fetchChennaiRestaurants({
          q,
          limit: 4,
          offset: 0,
          signal: controller.signal,
        })
          .then((res) => res.restaurants)
          .catch(() => [] as Restaurant[]),
        fetchChennaiDishes({
          q,
          limit: 4,
          offset: 0,
          signal: controller.signal,
        })
          .then((res) => res.dishes)
          .catch(() => [] as Dish[]),
      ])
        .then(([restaurants, dishes]) => {
          setLiveSearchResults(restaurants);
          setLiveDishResults(dishes);
        })
        .finally(() => setSearchingLive(false));
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { restaurants: [] as Restaurant[], dishes: [] as Dish[] };
    const matchedLocal = RESTAURANTS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
        r.city.toLowerCase().includes(q)
    ).slice(0, 2);
    const combinedRestaurants =
      liveSearchResults.length > 0 ? liveSearchResults : matchedLocal;
    const matchedLocalDishes = allDishes
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.restaurantName.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const combinedDishes =
      liveDishResults.length > 0 ? liveDishResults : matchedLocalDishes;
    return { restaurants: combinedRestaurants, dishes: combinedDishes };
  }, [query, allDishes, liveSearchResults, liveDishResults]);

  const hasResults =
    searchResults.restaurants.length > 0 || searchResults.dishes.length > 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.restaurants.length > 0) {
      onSelectRestaurant(searchResults.restaurants[0]);
    } else if (searchResults.dishes.length > 0) {
      const dish = searchResults.dishes[0];
      if (dish.isLiveApi) {
        onSelectRestaurant(buildRestaurantStubFromDish(dish));
      } else {
        const target = RESTAURANTS.find((r) => r.id === dish.restaurantId);
        if (target) onSelectRestaurant(target);
      }
    } else {
      onNavigate('restaurants', 'All');
    }
  };

  const featuredRestaurants =
    liveChennai.length > 0 ? liveChennai : RESTAURANTS.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-accent">
              {chennaiCount
                ? `Explore ${chennaiCount.toLocaleString('en-IN')}+ live restaurants in Chennai`
                : 'Hot meals from Chennai kitchens'}
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
              Good food, delivered fresh in 30 minutes.
            </h1>
            <p className="mt-4 text-base text-ink-muted leading-relaxed max-w-lg">
              Discover top local restaurants, trending dishes, healthy bowls, and comforting desserts — all ready to order in a few taps.
            </p>

            {/* Live Search */}
            <div className="relative mt-7 max-w-lg">
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search restaurants or dishes..."
                    aria-label="Search for restaurants or dishes"
                    className="w-full h-12 pl-10 pr-4 bg-surface border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-5 bg-ink hover:bg-ink/90 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Search
                </button>
              </form>

              {query.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-[54px] z-20 bg-surface border border-line rounded-xl shadow-lg p-2 max-h-80 overflow-y-auto">
                  {searchingLive && !hasResults ? (
                    <div className="px-3 py-4 flex items-center justify-center gap-2 text-sm text-ink-muted">
                      <Loader2 className="w-4 h-4 animate-spin text-accent" aria-hidden="true" />
                      <span>Searching Chennai restaurants...</span>
                    </div>
                  ) : !hasResults ? (
                    <p className="px-3 py-4 text-sm text-ink-muted text-center">
                      No matches for &ldquo;{query}&rdquo;. Try Biryani, Dosa, Pizza, or Adyar.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {searchResults.restaurants.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => onSelectRestaurant(r)}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-muted text-left transition-colors"
                        >
                          <div>
                            <div className="text-sm font-semibold text-ink">{r.name}</div>
                            <div className="text-xs text-ink-muted">
                              {r.locality ? `${r.locality}, ` : ''}
                              {r.city} · {r.cuisines[0]}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
                        </button>
                      ))}
                      {searchResults.dishes.map((d) => {
                        const handlePickDish = () => {
                          if (d.isLiveApi) {
                            onSelectRestaurant(buildRestaurantStubFromDish(d));
                          } else {
                            const target = RESTAURANTS.find(
                              (r) => r.id === d.restaurantId
                            );
                            if (target) onSelectRestaurant(target);
                          }
                        };
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={handlePickDish}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-muted text-left transition-colors"
                          >
                            <div>
                              <div className="text-sm font-medium text-ink">{d.name}</div>
                              <div className="text-xs text-ink-muted">
                                Dish · {d.restaurantName}
                                {d.locality ? ` · ${d.locality}` : ''}
                              </div>
                            </div>
                            <span className="text-sm font-semibold text-ink tabular-nums shrink-0">
                              ₹{d.price}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('restaurants', 'All')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Browse Restaurants
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('trending')}
                className="px-5 py-3 text-sm font-semibold text-ink border border-line bg-surface hover:bg-surface-muted rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                See What&rsquo;s Trending
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full lg:min-h-[420px] rounded-2xl overflow-hidden bg-surface-muted border border-line">
              <FoodImage
                src={HERO_IMAGE}
                alt="Spread of freshly cooked Indian dishes ready for delivery"
                fallbackLabel="CraveLane Kitchen Spread"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-white/85">Featured kitchen</p>
                  <p className="font-display text-2xl font-bold leading-tight">
                    Spice Villa &amp; Tandoori Nights
                  </p>
                  <p className="mt-1 text-xs text-white/85">
                    Biryanis, masala dosa, kebabs &amp; butter naan · 25-30 min
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectRestaurant(RESTAURANTS[0])}
                  className="px-4 py-2 bg-white text-ink hover:bg-accent-soft text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Order now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Service Highlights Row */}
        <div className="mt-10 pt-8 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold text-ink">30-minute average delivery</div>
              <p className="text-ink-muted text-xs mt-0.5">
                Live status updates from kitchen prep to your door.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Tag className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold text-ink">20% off orders above ₹500</div>
              <p className="text-ink-muted text-xs mt-0.5">
                Use code SAVE20 or apply straight from the Offers page.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold text-ink">Contactless drop-off</div>
              <p className="text-ink-muted text-xs mt-0.5">
                Choose safe doorstep delivery right at checkout.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Explore by Highlight (Elevated from original 6 feature cards) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Explore what&rsquo;s cooking
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Jump straight to customer favorites, new kitchens, deals, and global cuisines.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_HIGHLIGHTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.targetView, item.filterPreset)}
              className="group text-left bg-surface rounded-xl border border-line overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="aspect-[16/10] w-full bg-surface-muted overflow-hidden">
                <FoodImage
                  src={item.image}
                  alt={item.title}
                  fallbackLabel={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs text-ink-muted">{item.meta}</span>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink group-hover:text-accent transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Chennai Restaurants Preview */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Popular Chennai restaurants
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Live listings from Chennai via IndiaRestros API (from public-apis).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('restaurants', 'All')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover transition-colors whitespace-nowrap shrink-0 w-fit"
          >
            {chennaiCount
              ? `Browse all ${chennaiCount.toLocaleString('en-IN')} places`
              : 'View all Chennai restaurants'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRestaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              onSelect={onSelectRestaurant}
            />
          ))}
        </div>
      </section>

      {/* Clean Offer Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <div className="bg-surface border border-line rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-accent">Featured deal · Code SAVE20</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink">
              Save 20% on your next order above ₹500
            </h2>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Apply SAVE20 now and it will automatically discount your cart once you cross ₹500 — plus free delivery unlocks at ₹499.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onApplyCoupon('SAVE20')}
              className={`px-5 py-3 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                appliedCoupon === 'SAVE20'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-accent hover:bg-accent-hover text-white'
              }`}
            >
              {appliedCoupon === 'SAVE20' ? 'SAVE20 Applied' : 'Apply SAVE20'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('offers')}
              className="px-5 py-3 text-sm font-semibold text-ink border border-line hover:bg-surface-muted rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              All Offers
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
