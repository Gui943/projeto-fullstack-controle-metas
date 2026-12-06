import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';

// https://nuxt.com/docs/api/configuration/nuxt-config

const Roxo = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{violet.50}',
      100: '{violet.100}',
      200: '{violet.200}',
      300: '{violet.300}',
      400: '{violet.400}',
      500: '{violet.500}',
      600: '{violet.600}',
      700: '{violet.700}',
      800: '{violet.800}',
      900: '{violet.900}',
      950: '{violet.950}',
    },
  },
});

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@primevue/nuxt-module', '@pinia/nuxt'],
  primevue: {
    options: {
      theme: {
        preset: Roxo,
        options: { darkModeSelector: '.app-dark' },
      },
    },
  },
  css: ['primeicons/primeicons.css', '~/assets/css/main.css'],
  ssr: false,
  runtimeConfig: {
    public: { apiBase: 'http://localhost:3001' },
  },
});
