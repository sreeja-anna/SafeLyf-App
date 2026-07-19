
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import db from '@db/vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  base: '/SafeLyf-App/', 
  plugins: [
    db({
      // Support for legacy code that imports the SDK with @/integrations, @/entities, etc.
      // can be removed if the code has been updated to use the new SDK imports from @db/sdk
      legacySDKImports: process.env.DB_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),
    react(),
  ]
});
