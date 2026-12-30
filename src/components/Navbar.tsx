import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { RouteView } from '../types';

interface NavbarProps {
  currentView: RouteView;
  cartCount: number;
  hasActiveOrder: boolean;
  onNavigate: (view: RouteView) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: { label: string; view: RouteView }[] = [
  { label: 'Home', view: 'home' },
  { label: 'Restaurants', view: 'restaurants' },
  { label: 'Trending', view: 'trending' },
  { label: 'Offers', view: 'offers' },
];

export function Navbar({
  currentView,
  cartCount,
  hasActiveOrder,
  onNavigate,
  onOpenCart,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: RouteView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
        >
          Crave<span className="text-accent">Lane</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              currentView === item.view ||
              (item.view === 'restaurants' && currentView === 'restaurant');
            return (
              <a
                key={item.view}
                href={`#${item.view}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.view);
                }}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  active
                    ? 'text-ink border-accent'
                    : 'border-transparent hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {hasActiveOrder && (
            <a
              href="#tracking"
              onClick={(e) => {
                e.preventDefault();
                handleNav('tracking');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                currentView === 'tracking'
                  ? 'text-ink border-accent'
                  : 'border-transparent hover:text-ink'
              }`}
            >
              Track Order
            </a>
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label={`Open cart with ${cartCount} items`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="tabular-nums opacity-95">({cartCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-ink hover:bg-surface-muted transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-line bg-surface px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              currentView === item.view ||
              (item.view === 'restaurants' && currentView === 'restaurant');
            return (
              <a
                key={item.view}
                href={`#${item.view}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.view);
                }}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink hover:bg-surface-muted'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {hasActiveOrder && (
            <a
              href="#tracking"
              onClick={(e) => {
                e.preventDefault();
                handleNav('tracking');
              }}
              className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'tracking'
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink hover:bg-surface-muted'
              }`}
            >
              Track Order
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
