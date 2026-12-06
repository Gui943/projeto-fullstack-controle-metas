<script setup lang="ts">
definePageMeta({ middleware: 'guest' });
import { useAuthStore } from '~/stores/auth';

const auth = useAuthStore();
const modoCadastro = ref(false);
const nome = ref('');
const email = ref('');
const senha = ref('');
const erro = ref('');
const carregando = ref(false);

async function enviar() {
  erro.value = '';
  carregando.value = true;
  try {
    if (modoCadastro.value) {
      await auth.cadastrar(nome.value, email.value, senha.value);
    } else {
      await auth.login(email.value, senha.value);
    }
    await navigateTo('/');
  } catch (e: any) {
    erro.value = e?.data?.message ?? 'Não foi possível entrar';
  } finally {
    carregando.value = false;
  }
}
</script>

<template>
  <div class="tela">
    <Card style="width: 24rem">
      <template #title>{{ modoCadastro ? 'Criar conta' : 'Entrar' }}</template>
      <template #content>
        <div class="campos">
          <InputText v-if="modoCadastro" v-model="nome" placeholder="Nome" />
          <InputText v-model="email" placeholder="E-mail" />
          <InputText v-model="senha" type="password" placeholder="Senha" @keyup.enter="enviar" />
          <Message v-if="erro" severity="error" size="small">{{ erro }}</Message>
          <Button :label="modoCadastro ? 'Cadastrar' : 'Entrar'" :loading="carregando" @click="enviar" />
          <Button
            :label="modoCadastro ? 'Já tenho conta' : 'Criar conta'"
            severity="secondary"
            text
            @click="modoCadastro = !modoCadastro"
          />
        </div>
      </template>
    </Card>
  </div>
</template>

<style scoped>
.tela { min-height: 100vh; display: flex; align-items: center; justify-content: center; }
.campos { display: flex; flex-direction: column; gap: 1rem; }
</style>