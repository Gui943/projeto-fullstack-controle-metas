import Aura from '@primeuix/themes/aura';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@primevue/nuxt-module', '@pinia/nuxt'],
  primevue: {
    options: {
      theme: { preset: Aura },
    },
  },
  css: ['primeicons/primeicons.css'],
  ssr: false,
  runtimeConfig: {
    public: { apiBase: 'http://localhost:3001' },
  },
});
