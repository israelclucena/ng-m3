## Unreleased

### 🚀 Features

- **core:** select/checkbox/switch/slider implement Signal Forms' `FormValueControl`/`FormCheckboxControl` contract (`value`/`checked` as `model()`, plus `disabled`/`touched`/`invalid`/`errors`/`touch()`), so `[formField]` works on them with no manual wiring — only `iu-input` had this before. New `iu-radio-group` groups `iu-radio` options under one bound value and implements the contract at the group level (a single `iu-radio`'s own `value` is the option, not the field's value, so it can't implement the contract itself). `iu-slider`'s `min`/`max` inputs now also accept `undefined`, since `FormField` writes the schema's `min()`/`max()` constraint straight into them when `[formField]` is bound. `/exemplo-cadastro`, `/exemplo-formulario-etapas` and `/exemplo-configuracoes` now use `[formField]` on their select/checkbox/switch/radio/slider fields instead of manual `value.set()`/`markAsTouched()`.

### 🧹 Chore

- **deps:** bump Angular framework 21.2.13 → 21.2.14; align CLI/tooling and CDK/Material to 21.2.13 (highest available 21.2.x patch — these tracks have no 21.2.14)

## 1.0.1 (2026-03-27)

### 🚀 Features

- **mf:** activate Module Federation — shell + remote-properties ([cbb8ddd](https://github.com/israelclucena/ng-m3/commit/cbb8ddd))
- **sprint-010:** add PropertyCard component and LisboaRent property listing page ([0831925](https://github.com/israelclucena/ng-m3/commit/0831925))
- **sprint-011:** add PropertyDetail component, PropertyResourceService, and Sprint 011 planning doc ([6904a9c](https://github.com/israelclucena/ng-m3/commit/6904a9c))
- **sprint-012:** add PropertyFilter sidebar, FavouritesService, and wire into features page ([733834f](https://github.com/israelclucena/ng-m3/commit/733834f))
- **sprint-013:** add PropertyMap (Leaflet), PropertyComparison, Paginator + wire into dashboard ([0becedb](https://github.com/israelclucena/ng-m3/commit/0becedb))
- **sprint-014-015:** add PropertyBooking modal, AuthService, AuthLogin, AuthRegister + wire into dashboard ([26f94fd](https://github.com/israelclucena/ng-m3/commit/26f94fd))
- **sprint-016-017:** add UserProfile, MyBookings, MyFavourites, AddProperty, ManageListings + wire into dashboard ([2a668fd](https://github.com/israelclucena/ng-m3/commit/2a668fd))
- **sprint-018:** add Messaging module and NotificationBell + wire into dashboard ([3753730](https://github.com/israelclucena/ng-m3/commit/3753730))
- **sprint-018:** activate MESSAGING_MODULE and NOTIFICATION_BELL feature flags ([09c1387](https://github.com/israelclucena/ng-m3/commit/09c1387))
- **sprint-019:** add PropertySearchService + GlobalSearchComponent + wire into dashboard ([a60d74f](https://github.com/israelclucena/ng-m3/commit/a60d74f))
- **sprint-019:** add ReviewsModule — RatingDisplay, ReviewCard, PropertyReviews + stories ([42d0892](https://github.com/israelclucena/ng-m3/commit/42d0892))
- **sprint-020:** add PaymentFlow + LandlordAnalytics + wire into dashboard ([ba1ed92](https://github.com/israelclucena/ng-m3/commit/ba1ed92))
- **sprint-020:** add PWA support — service worker, manifest, meta tags ([#6750](https://github.com/israelclucena/ng-m3/issues/6750))
- **sprint-021:** add AdminPanel — moderation tabs for inquiries, bookings, reviews, properties ([52766ff](https://github.com/israelclucena/ng-m3/commit/52766ff))
- **sprint-021:** add I18nService + LocaleSwitcher + PT-PT/EN-GB translations ([9b01cc1](https://github.com/israelclucena/ng-m3/commit/9b01cc1))
- **sprint-022:** Angular Router + route-level lazy loading + signal debounce utility ([a8ed8f3](https://github.com/israelclucena/ng-m3/commit/a8ed8f3))
- **sprint-023:** add SSR, error pages, HTTP error interceptor, and hydration ([6f6c62d](https://github.com/israelclucena/ng-m3/commit/6f6c62d))
- **sprint-024:** add WebVitalsService, WebVitalsWidget, signalForm utility, and Playwright E2E smoke tests ([55be652](https://github.com/israelclucena/ng-m3/commit/55be652))
- **sprint-025:** migrate PropertyBookingComponent to createSignalForm() + upgrade Storybook to 10.3.0 ([0a9289f](https://github.com/israelclucena/ng-m3/commit/0a9289f))
- **sprint-025:** add Playwright user flow E2E tests + Sprint 025 feature flags ([6c5f884](https://github.com/israelclucena/ng-m3/commit/6c5f884))
- **sprint-026:** migrate auth forms to createSignalForm(), enhance CI pipeline, fix TS 5.9.3 compat ([3bd381e](https://github.com/israelclucena/ng-m3/commit/3bd381e))
- **sprint-027:** add resource() API service utility for async signal data fetching ([6f680e3](https://github.com/israelclucena/ng-m3/commit/6f680e3))
- **sprint-027:** add PropertyAvailabilityComponent with signal-based calendar and booking integration ([fb7e369](https://github.com/israelclucena/ng-m3/commit/fb7e369))
- **sprint-028:** add BookingCheckoutComponent multi-step flow + AvailabilityResourceService real-time polling ([08ff08d](https://github.com/israelclucena/ng-m3/commit/08ff08d))
- **sprint-029:** add PaymentService mock Stripe gateway + PaymentGatewayDemoComponent ([07b7ef8](https://github.com/israelclucena/ng-m3/commit/07b7ef8))
- **sprint-030:** add PaymentReceiptComponent, LandlordRevenueComponent, signal form union types ([008eb8f](https://github.com/israelclucena/ng-m3/commit/008eb8f))
- **sprint-031:** ResourceSnapshot pattern, Zoneless CD, template event cleanup ([aafdf29](https://github.com/israelclucena/ng-m3/commit/aafdf29))
- **sprint-032:** upgrade Angular 21.1→21.2.6 + TypeScript 5.9→6.0.2, activate TEMPLATE_ARROW_FNS + TS60_COMPAT flags ([ed92729](https://github.com/israelclucena/ng-m3/commit/ed92729))

### 🔥 Performance

- **dashboard:** convert routes to lazy loading — reduce initial bundle ([d6136d7](https://github.com/israelclucena/ng-m3/commit/d6136d7))

### ❤️ Thank You

- Israel Lucena @israelclucena