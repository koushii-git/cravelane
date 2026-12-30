# CraveLane

A modern food delivery storefront built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, featuring restaurant discovery, rich menus, trending dishes, active promo codes, a slide-over cart drawer, simulated checkout, and step-by-step order tracking.

## Features

- **Home & Live Search**: Split hero banner with instant search suggestions across restaurants and dishes, six highlight cards (*Top Picks*, *New Restaurants*, *Best Offers*, *Healthy Choices*, *Fast Delivery*, *Best Cuisines*), popular kitchens preview, and a featured promo banner.
- **Restaurants Directory**: Browse 7 local kitchens (*Spice Villa*, *Tandoori Nights*, *Veggie Delight*, *Ocean's Grill*, *The Royal Rasoi*, *Green Fork*, and *Royal Bites*) with search, cuisine filter tabs, and a **Pure Veg Only** toggle.
- **Restaurant Menus & Reviews**: View full restaurant details, filter dishes by category or veg preference, adjust quantities directly on dish cards, and post customer reviews with star ratings saved locally.
- **Trending Now**: Filterable collections for trending foods, desserts, fresh juices & coolers, and top-rated kitchens.
- **Offers & Cuisine Guide**: One-click promo codes (`SAVE20`, `COMBO80`, `FRIDAY120`) that apply directly to the cart, plus a global cuisine guide linking straight to matching restaurants.
- **Slide-Over Cart Drawer**: Quantity steppers, item removal, free delivery threshold tracker (`₹499`), promo code entry, 5% GST calculation, and automatic subtotal/discount totals.
- **Checkout & Order Tracking**: Delivery address form, contactless drop-off option, payment method selector (*UPI*, *Card*, *Cash on Delivery*), order receipt summary, and an interactive post-order tracking view.
- **Local Persistence**: Cart items, applied promo codes, customer reviews, and the latest active order are stored in `localStorage`.
- **Self-Contained Food Imagery**: All menu, restaurant, hero, dessert, and beverage photos are bundled locally under `src/assets/images/` (no external hotlinks).

## Tech Stack

- React 19 & TypeScript
- Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Lucide React icons
- Google Fonts (*Bricolage Grotesque* & *Plus Jakarta Sans*)

## Promo Codes

| Code | Discount | Minimum Order |
| :--- | :--- | :--- |
| `SAVE20` | 20% off (up to ₹150) | ₹500 |
| `COMBO80` | Flat ₹80 off | ₹450 |
| `FRIDAY120` | Flat ₹120 off | ₹650 |

Delivery is **₹25** and becomes **free** on orders of **₹499** or above.

## Project Structure

```text
├── docs/
│   └── images/                 # Visual workflow guide diagrams for this README
├── index.html                  # App metadata and font imports
├── vite.config.ts              # Vite config (copies src/assets into dist/)
├── src/
│   ├── main.tsx                # Application entry point
│   ├── index.css               # Tailwind v4 theme tokens & base styles
│   ├── types.ts                # Shared TypeScript interfaces
│   ├── App.tsx                 # State, localStorage persistence, view routing
│   ├── data/
│   │   └── catalog.ts          # Restaurants, dishes, offers, cuisines, reviews
│   ├── assets/
│   │   └── images/             # Locally bundled food photography
│   ├── components/
│   │   ├── CartDrawer.tsx
│   │   ├── DishCard.tsx
│   │   ├── FoodImage.tsx
│   │   ├── Footer.tsx
│   │   ├── Navbar.tsx
│   │   └── RestaurantCard.tsx
│   └── views/
│       ├── HomeView.tsx
│       ├── RestaurantsView.tsx
│       ├── RestaurantDetailView.tsx
│       ├── TrendingView.tsx
│       ├── OffersView.tsx
│       ├── CheckoutView.tsx
│       └── TrackingView.tsx
```

## Learning AI Studio with This Project

This repository was built step by step through natural prompts and attachments, making it a practical walkthrough for learning how to work in Google AI Studio:

### 1. Turn Existing HTML, CSS, and JS Files into a Working App
Attach rough prototype files directly to your prompt and ask to interpret their layout and rebuild them into a unified, responsive web app.

![01. Turn HTML Files into an App](docs/images/step1-upload-prototype.jpg)

### 2. Generate Cohesive, Locally Bundled Assets
Ask for matching photography so every card, menu item, and category shares a consistent look and loads locally without fragile external links.

![02. Generate Matching Assets](docs/images/step2-generate-assets.jpg)

### 3. Fix Visual Bugs by Attaching Screenshots
When something looks wrong—such as a mismatched dish photo—attach a screenshot directly in chat so the exact issue can be identified and replaced.

![03. Fix Bugs with Screenshots](docs/images/step3-visual-debugging.jpg)

### 4. Document, Verify, and Share
Wrap up by asking for clear documentation, running type checks (`npm run lint`) and a production build (`npm run build`), then previewing and sharing your app.

![04. Document, Verify & Share](docs/images/step4-document-and-build.jpg)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (port 3000):
   ```bash
   npm run dev
   ```
3. Run type checking:
   ```bash
   npm run lint
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Preview the production build locally:
   ```bash
   npm run preview
   ```

## Note

Checkout and payment are **simulated** client-side for demonstration purposes—no real charges are processed.
