import { useAuthStore } from '~/stores/auth';

export function useApi() {
  const { public: { apiBase } } = useRuntimeConfig();
  const auth = useAuthStore();

  async function api<T>(caminho: string, opcoes: Record<string, unknown> = {}) {
    try {
      return await $fetch<T>(`${apiBase}${caminho}`, {
        ...opcoes,
        headers: { Authorization: `Bearer ${auth.token}` },
      });
    } catch (erro: any) {
      if (erro?.statusCode === 401) {
        auth.logout();
        await navigateTo('/login');
      }
      throw erro;
    }
  }

  return { api };
}