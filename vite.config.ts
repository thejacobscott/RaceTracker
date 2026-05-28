import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icon.svg',
        'apple-touch-icon.svg',
        'favicon.ico',
        'screen-dashboard.png',
        'screen-analytics.png',
      ],
      manifest: {
        name: 'Tri Tracker — Ironman 70.3',
        short_name: 'Tri Tracker',
        description:
          'A personal training instrument for an Ironman 70.3 build. Local, single-user, no sync.',
        theme_color: '#a87b3a',
        background_color: '#f7f3eb',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icon-maskable.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
          {
            src: '/apple-touch-icon.svg',
            sizes: '180x180',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
        screenshots: [
          {
            src: '/screen-dashboard.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Dashboard — countdown, phase, readiness, weekly load',
          },
          {
            src: '/screen-analytics.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Analytics — pace, HR, volume, ACWR, PR board',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,woff,ttf}'],
        // Self-hosted fonts can be large — bump the threshold.
        maximumFileSizeToCacheInBytes: 5_000_000,
        runtimeCaching: [
          {
            // Cache same-origin GETs (the only kind we make) with a stale-while-revalidate.
            urlPattern: ({ url }) => url.origin === self.location.origin,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'tri-tracker-assets',
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Split heavy third-party deps into vendor chunks so the main
        // bundle stays lean. Recharts is the heaviest by far (~150KB);
        // Dexie + react-router pull their own weight too.
        manualChunks: {
          'recharts': ['recharts'],
          'dexie': ['dexie', 'dexie-react-hooks'],
          'react-router': ['react-router-dom'],
        },
      },
    },
  },
});
