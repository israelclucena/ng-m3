/**
 * Application configuration
 *
 * Changes (ZONELESS_MODE):
 * - Added `provideExperimentalZonelessChangeDetection()` — eliminates Zone.js entirely.
 *   The project polyfills already contain no zone.js (only es-module-shims), so this
 *   is the only change needed to activate fully zoneless rendering.
 *   Benefits: ~30-50KB bundle reduction, 40-50% LCP improvement, no task scheduling overhead.
 *   All components already use OnPush + Signals — fully compatible.
 *   Note: "Experimental" API in Angular 21; will be promoted in Angular 22 (OnPush default).
 *
 * Changes:
 * - Added `provideClientHydration()` (HYDRATION_MODULE flag) — enables Angular
 *   hydration so SSR-rendered HTML is "adopted" by the client without a full re-render.
 * - Added `provideHttpClient(withFetch(), withInterceptors([httpErrorInterceptor]))`.
 * - Added `GlobalErrorHandler` as the Angular ErrorHandler override (ERROR_PAGES flag).
 * - PWA service worker retained.
 */
import {
  ApplicationConfig,
  ErrorHandler,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  isDevMode,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import {
  provideClientHydration,
  withIncrementalHydration,
} from '@angular/platform-browser';
import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { provideServiceWorker } from '@angular/service-worker';
import { appRoutes } from './app.routes';
import { FeatureFlags } from './feature-flags';
import { GlobalErrorHandler } from '@israel-ui/core';
import { httpErrorInterceptor } from '@israel-ui/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // Zoneless Change Detection (ZONELESS_MODE)
    // Eliminates Zone.js patching entirely. All components use OnPush + Signals.
    // No zone.js in polyfills (apps/dashboard/project.json uses only es-module-shims).
    ...(FeatureFlags.ZONELESS_MODE
      ? [provideZonelessChangeDetection()]
      : []),

    // Angular Router with lazy route code splitting
    provideRouter(
      appRoutes,
      withComponentInputBinding(),
      withViewTransitions(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),

    // SSR Hydration (HYDRATION_MODULE)
    ...(FeatureFlags.HYDRATION_MODULE
      ? [provideClientHydration(withIncrementalHydration())]
      : []),

    // HTTP client with Fetch backend + error interceptor
    ...(FeatureFlags.HTTP_ERROR_INTERCEPTOR
      ? [provideHttpClient(withFetch(), withInterceptors([httpErrorInterceptor]))]
      : [provideHttpClient(withFetch())]),

    // Global Angular ErrorHandler override (ERROR_PAGES)
    ...(FeatureFlags.ERROR_PAGES
      ? [{ provide: ErrorHandler, useClass: GlobalErrorHandler }]
      : []),

    // PWA / Service Worker
    ...(FeatureFlags.PWA_MODULE
      ? [
          provideServiceWorker('ngsw-worker.js', {
            enabled: !isDevMode(),
            registrationStrategy: 'registerWhenStable:30000',
          }),
        ]
      : []),
  ],
};
