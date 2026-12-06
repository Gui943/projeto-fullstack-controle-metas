import { useAuthStore } from '~/stores/auth';

export default defineNuxtRouteMiddleware(() => {
  const auth = useAuthStore();
  if (!auth.logado) {
    return navigateTo('/login');
  }
});