import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') as string | null,
  }),
  getters: {
    logado: (state) => !!state.token,
  },
  actions: {
    async login(email: string, senha: string) {
      const { public: { apiBase } } = useRuntimeConfig();
      const resposta = await $fetch<{ access_token: string }>(`${apiBase}/auth/login`, {
        method: 'POST',
        body: { email, senha },
      });
      this.token = resposta.access_token;
      localStorage.setItem('token', this.token);
    },
    async cadastrar(nome: string, email: string, senha: string) {
      const { public: { apiBase } } = useRuntimeConfig();
      await $fetch(`${apiBase}/usuarios`, {
        method: 'POST',
        body: { nome, email, senha },
      });
      await this.login(email, senha);
    },
    logout() {
      this.token = null;
      localStorage.removeItem('token');
    },
  },
});