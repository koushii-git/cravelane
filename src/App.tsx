import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { INITIAL_REVIEWS, findRestaurantById } from './data/catalog';
import type {
  CartItem,
  Dish,
  PlacedOrder,
  Restaurant,
  RestaurantCategory,
  Review,
  RouteView,
} from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomeView } from './views/HomeView';
import { RestaurantsView } from './views/RestaurantsView';
import { RestaurantDetailView } from './views/RestaurantDetailView';
import { TrendingView } from './views/TrendingView';
import { OffersView } from './views/OffersView';
import { CheckoutView } from './views/CheckoutView';
import { TrackingView } from './views/TrackingView';

const STORAGE_CART = 'cravelane_cart_v1';
const STORAGE_COUPON = 'cravelane_coupon_v1';
const STORAGE_REVIEWS = 'cravelane_reviews_v1';
const STORAGE_ORDER = 'cravelane_last_order_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<RouteView>('home');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant>(
    () => findRestaurantById('spice-villa')!
  );
  const [restaurantCategory, setRestaurantCategory] = useState<RestaurantCategory>('All');
  const [cartOpen, setCartOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_CART, []));
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(() =>
    readStorage(STORAGE_COUPON, null)
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    readStorage(STORAGE_REVIEWS, INITIAL_REVIEWS)
  );
  const [activeOrder, setActiveOrder] = useState<PlacedOrder | null>(() =>
    readStorage(STORAGE_ORDER, null)
  );

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_COUPON, JSON.stringify(appliedCoupon));
  }, [appliedCoupon]);

  useEffect(() => {
    localStorage.setItem(STORAGE_REVIEWS, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    if (activeOrder) {
      localStorage.setItem(STORAGE_ORDER, JSON.stringify(activeOrder));
    }
  }, [activeOrder]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((item) => {
      map[item.dishId] = item.quantity;
    });
    return map;
  }, [cart]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const handleNavigate = (nextView: RouteView, preset?: RestaurantCategory) => {
    if (preset) {
      setRestaurantCategory(preset);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRestaurant = (target: Restaurant | string) => {
    if (typeof target === 'string') {
      const found = findRestaurantById(target);
      if (found) setSelectedRestaurant(found);
    } else {
      setSelectedRestaurant(target);
    }
    setView('restaurant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (dish: Dish) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.dishId === dish.id);
      if (existing) {
        return prev.map((i) =>
          i.dishId === dish.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          dishId: dish.id,
          name: dish.name,
          restaurantId: dish.restaurantId,
          restaurantName: dish.restaurantName,
          price: dish.price,
          veg: dish.veg,
          image: dish.image,
          quantity: 1,
        },
      ];
    });
    showToast(`Added ${dish.name} to cart`);
  };

  const handleUpdateQty = (dishId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.dishId === dishId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (dishId: string) => {
    setCart((prev) => prev.filter((item) => item.dishId !== dishId));
  };

  const handleClearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const handleApplyCoupon = (code: string) => {
    setAppliedCoupon(code);
    showToast(`Promo code ${code} applied`);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    showToast('Promo code removed');
  };

  const handleAddReview = (reviewData: Omit<Review, 'id' | 'createdAt'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      createdAt: 'Just now',
    };
    setReviews((prev) => [newReview, ...prev]);
    showToast('Review posted');
  };

  const handlePlaceOrder = (order: PlacedOrder) => {
    setActiveOrder(order);
    setCart([]);
    setAppliedCoupon(null);
    setView('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdvanceStep = () => {
    setActiveOrder((prev) => {
      if (!prev || prev.step >= 3) return prev;
      return { ...prev, step: (prev.step + 1) as 0 | 1 | 2 | 3 };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar
        currentView={view}
        cartCount={cartCount}
        hasActiveOrder={Boolean(activeOrder)}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectRestaurant={handleSelectRestaurant}
            onApplyCoupon={handleApplyCoupon}
            appliedCoupon={appliedCoupon}
          />
        )}

        {view === 'restaurants' && (
          <RestaurantsView
            activeCategory={restaurantCategory}
            onCategoryChange={setRestaurantCategory}
            onSelectRestaurant={handleSelectRestaurant}
          />
        )}

        {view === 'restaurant' && (
          <RestaurantDetailView
            restaurant={selectedRestaurant}
            cartQuantities={cartQuantities}
            reviews={reviews}
            onBack={() => handleNavigate('restaurants')}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onAddReview={handleAddReview}
          />
        )}

        {view === 'trending' && (
          <TrendingView
            cartQuantities={cartQuantities}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onSelectRestaurant={handleSelectRestaurant}
          />
        )}

        {view === 'offers' && (
          <OffersView
            appliedCoupon={appliedCoupon}
            subtotal={cartSubtotal}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            onBrowseCuisine={(cat) => handleNavigate('restaurants', cat)}
          />
        )}

        {view === 'checkout' && (
          <CheckoutView
            items={cart}
            appliedCoupon={appliedCoupon}
            onBack={() => {
              setCartOpen(true);
              handleNavigate('restaurants');
            }}
            onPlaceOrder={handlePlaceOrder}
            onBrowseRestaurants={() => handleNavigate('restaurants', 'All')}
          />
        )}

        {view === 'tracking' && activeOrder && (
          <TrackingView
            order={activeOrder}
            onAdvanceStep={handleAdvanceStep}
            onBackHome={() => handleNavigate('home')}
            onBrowseRestaurants={() => handleNavigate('restaurants', 'All')}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <CartDrawer
        open={cartOpen}
        items={cart}
        appliedCoupon={appliedCoupon}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={handleRemoveCoupon}
        onCheckout={() => {
          setCartOpen(false);
          handleNavigate('checkout');
        }}
        onBrowseRestaurants={() => handleNavigate('restaurants', 'All')}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-ink text-white text-xs font-semibold rounded-xl shadow-lg"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
