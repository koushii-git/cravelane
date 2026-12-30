import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import {
  fetchChennaiRestaurantDetail,
  fetchChennaiRestaurantMenu,
} from '../services/chennaiApi';
import type { Dish, Restaurant, Review } from '../types';
import { DishCard } from '../components/DishCard';
import { FoodImage } from '../components/FoodImage';

interface RestaurantDetailViewProps {
  restaurant: Restaurant;
  cartQuantities: Record<string, number>;
  reviews: Review[];
  onBack: () => void;
  onAddToCart: (dish: Dish) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onAddReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;
}

export function RestaurantDetailView({
  restaurant,
  cartQuantities,
  reviews,
  onBack,
  onAddToCart,
  onUpdateQty,
  onAddReview,
}: RestaurantDetailViewProps) {
  const [detail, setDetail] = useState<Restaurant>(restaurant);
  const [liveDishes, setLiveDishes] = useState<Dish[]>(restaurant.dishes);
  const [liveSections, setLiveSections] = useState<string[]>([]);
  const [menuSource, setMenuSource] = useState<string | undefined>(undefined);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);

  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');

  useEffect(() => {
    setDetail(restaurant);
    setLiveDishes(restaurant.dishes);
    setLiveSections([]);
    setMenuSource(undefined);
    setMenuError(null);
    setSelectedCategory('All');

    if (!restaurant.isLiveApi) {
      setMenuLoading(false);
      return;
    }

    const controller = new AbortController();
    setMenuLoading(true);

    Promise.all([
      fetchChennaiRestaurantDetail(restaurant.id, controller.signal).catch(() => restaurant),
      fetchChennaiRestaurantMenu(restaurant, controller.signal),
    ])
      .then(([fullDetail, menuResult]) => {
        setDetail({
          ...restaurant,
          ...fullDetail,
          image: fullDetail.image || restaurant.image,
          photoUrls:
            fullDetail.photoUrls && fullDetail.photoUrls.length > 0
              ? fullDetail.photoUrls
              : restaurant.photoUrls,
        });
        setLiveDishes(menuResult.dishes);
        setLiveSections(menuResult.sections);
        setMenuSource(menuResult.source);
      })
      .catch((err) => {
        if ((err as { name?: string }).name === 'AbortError') return;
        setMenuError(
          err instanceof Error
            ? err.message
            : 'Unable to load menu right now.'
        );
      })
      .finally(() => {
        setMenuLoading(false);
      });

    return () => controller.abort();
  }, [restaurant]);

  const activeDishes = detail.isLiveApi ? liveDishes : detail.dishes;

  const availableCategories = useMemo(() => {
    if (detail.isLiveApi && liveSections.length > 0) {
      return ['All', ...liveSections];
    }
    const set = new Set<string>();
    activeDishes.forEach((d) => set.add(d.category));
    return ['All', ...Array.from(set)];
  }, [detail.isLiveApi, liveSections, activeDishes]);

  const filteredDishes = useMemo(() => {
    return activeDishes.filter((dish) => {
      const catMatch =
        selectedCategory === 'All' ||
        (detail.isLiveApi && liveSections.length > 0
          ? dish.sectionName === selectedCategory
          : dish.category === selectedCategory);
      const vegMatch = !vegOnly || dish.veg;
      return catMatch && vegMatch;
    });
  }, [activeDishes, selectedCategory, vegOnly, detail.isLiveApi, liveSections.length]);

  const restaurantReviews = useMemo(
    () => reviews.filter((r) => r.restaurantId === detail.id),
    [reviews, detail.id]
  );

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) {
      setReviewNotice('Please write a short review before submitting.');
      return;
    }
    onAddReview({
      restaurantId: detail.id,
      author: author.trim() || 'Guest Diner',
      rating,
      comment: trimmed,
    });
    setAuthor('');
    setRating(5);
    setComment('');
    setReviewNotice('Thanks! Your review has been posted.');
  };

  const locationLabel = detail.locality
    ? `${detail.locality}, ${detail.city}`
    : detail.city;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Restaurants
      </button>

      {/* Restaurant Hero Banner */}
      <div className="bg-surface border border-line rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              {locationLabel}
            </span>
            {detail.rating > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-ink font-semibold tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                  {detail.rating.toFixed(1)} (
                  {(detail.reviewCount + restaurantReviews.length).toLocaleString('en-IN')}{' '}
                  reviews)
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {detail.isLiveApi ? detail.hours : detail.deliveryTime}
            </span>
            {typeof detail.openNow === 'boolean' && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  detail.openNow
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-surface-muted text-ink-muted'
                }`}
              >
                {detail.openNow ? 'Open now' : 'Closed'}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            {detail.name}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
            {detail.address || detail.tagline}
          </p>

          <div className="mt-5 pt-5 border-t border-line flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
            <span>{detail.cuisines.join(' · ')}</span>
            {detail.costForTwo > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">₹{detail.costForTwo} for two</span>
              </>
            )}
            {detail.vegOnly && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700">Pure Veg</span>
              </>
            )}
          </div>

          {/* Direct actions for live API restaurants */}
          {detail.isLiveApi && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {detail.phone && (
                <a
                  href={`tel:${detail.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-surface-muted hover:bg-line/70 text-ink rounded-lg transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  {detail.phone}
                </a>
              )}
              {detail.mapsUrl && (
                <a
                  href={detail.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-surface-muted hover:bg-line/70 text-ink rounded-lg transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  Google Maps
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
              {detail.sourceUrl && (
                <a
                  href={detail.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-accent-soft text-accent hover:bg-accent hover:text-white rounded-lg transition-colors"
                >
                  IndiaRestros Page
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          {detail.offerLabel && (
            <p className="mt-3 text-xs font-semibold text-accent">
              Offer: {detail.offerLabel}
            </p>
          )}
        </div>

        <div className="md:col-span-5 h-56 md:h-auto bg-surface-muted overflow-hidden">
          <FoodImage
            src={detail.image}
            alt={detail.name}
            fallbackLabel={detail.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Extra photos strip for live API restaurants */}
      {detail.isLiveApi && detail.photoUrls && detail.photoUrls.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {detail.photoUrls.slice(0, 6).map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="w-32 h-20 rounded-lg overflow-hidden border border-line bg-surface-muted shrink-0"
            >
              <FoodImage
                src={url}
                alt={`${detail.name} photo ${idx + 1}`}
                fallbackLabel={detail.name}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Menu Controls */}
      {activeDishes.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-line">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1">
            {availableCategories.slice(0, 12).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-ink text-white'
                      : 'bg-surface border border-line text-ink-muted hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {!detail.vegOnly && (
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              aria-pressed={vegOnly}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                vegOnly
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-surface text-ink border-line hover:bg-surface-muted'
              }`}
            >
              Veg Only
            </button>
          )}
        </div>
      )}

      {/* Menu Dishes Grid */}
      <section className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 className="font-display text-2xl font-bold text-ink">
            Menu {activeDishes.length > 0 ? `(${filteredDishes.length})` : ''}
          </h2>
          {menuSource && (
            <span className="text-xs text-ink-muted">
              Live menu data via IndiaRestros ({menuSource})
            </span>
          )}
        </div>

        {menuLoading ? (
          <div className="py-14 bg-surface border border-line rounded-xl flex flex-col items-center justify-center gap-3 text-sm text-ink-muted">
            <Loader2 className="w-5 h-5 animate-spin text-accent" aria-hidden="true" />
            <span>Loading live menu for {detail.name}...</span>
          </div>
        ) : menuError ? (
          <p className="text-sm text-ink-muted py-10 text-center bg-surface border border-line rounded-xl">
            {menuError}
          </p>
        ) : activeDishes.length === 0 ? (
          <div className="py-12 px-6 text-center bg-surface border border-line rounded-xl">
            <p className="text-sm font-medium text-ink">
              Digitized menu items aren&rsquo;t available for this location yet.
            </p>
            <p className="mt-1 text-xs text-ink-muted max-w-md mx-auto">
              You can still call the restaurant, open directions in Google Maps, or view its listing on IndiaRestros above.
            </p>
          </div>
        ) : filteredDishes.length === 0 ? (
          <p className="text-sm text-ink-muted py-10 text-center bg-surface border border-line rounded-xl">
            No dishes match the selected filter.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                quantity={cartQuantities[dish.id] || 0}
                onAdd={onAddToCart}
                onUpdateQty={onUpdateQty}
              />
            ))}
          </div>
        )}
      </section>

      {/* Customer Reviews Section */}
      <section className="mt-16 pt-10 border-t border-line grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-bold text-ink">
            Leave a review
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Share feedback about your meal from {detail.name}.
          </p>

          <form
            onSubmit={handleReviewSubmit}
            className="mt-5 bg-surface border border-line rounded-xl p-5 space-y-4"
          >
            <div>
              <label
                htmlFor="review-author"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Your name (optional)
              </label>
              <input
                id="review-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Rohan M."
                className="w-full h-10 px-3.5 bg-canvas border border-line rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-ink mb-1.5">
                Rating
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5 stars`}
                    className="p-1.5 rounded-lg hover:bg-surface-muted transition-colors"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        value <= rating
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-line'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs text-ink-muted tabular-nums">
                  {rating}/5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Your feedback
              </label>
              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell others about the dishes, packaging, or delivery speed..."
                className="w-full p-3.5 bg-canvas border border-line rounded-lg text-sm text-ink focus:outline-none focus:border-accent resize-none"
              />
            </div>

            {reviewNotice && (
              <p className="text-xs font-medium text-accent">{reviewNotice}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-ink hover:bg-ink/90 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Post Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-ink">
            Recent reviews ({restaurantReviews.length})
          </h2>

          {restaurantReviews.length === 0 ? (
            <p className="mt-5 text-sm text-ink-muted bg-surface border border-line rounded-xl p-6">
              No local CraveLane reviews yet for {detail.name}. Be the first to share what you ordered!
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {restaurantReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-surface border border-line rounded-xl p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-ink">{rev.author}</div>
                      <div className="text-xs text-ink-muted">{rev.createdAt}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-ink-muted leading-relaxed">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
