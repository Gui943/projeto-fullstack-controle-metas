<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';

definePageMeta({ middleware: 'auth' });

type Aporte = { id: string; valor: number; data: string };
type Objetivo = {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  contexto: string;
  dataLimite: string;
  valorAlvo: number | null;
  valorAtual: number;
  percentual: number | null;
  aportes: Aporte[];
};

const auth = useAuthStore();
const { api } = useApi();

const categorias = ['Viagem', 'Bens materiais', 'Reserva financeira', 'Equipamento de trabalho', 'Estudos', 'Outros'];
const contextos = ['pessoal', 'profissional'];

const objetivos = ref<Objetivo[]>([]);

async function carregar() {
  objetivos.value = await api<Objetivo[]>('/objetivos');
}
onMounted(carregar);

// ---- novo objetivo ----
const dialogObjetivo = ref(false);
const erro = ref('');
const form = reactive({
  titulo: '',
  descricao: '',
  categoria: '',
  contexto: 'pessoal',
  dataLimite: null as Date | null,
  valorAlvo: null as number | null,
});

function limparForm() {
  form.titulo = '';
  form.descricao = '';
  form.categoria = '';
  form.contexto = 'pessoal';
  form.dataLimite = null;
  form.valorAlvo = null;
  erro.value = '';
}

async function salvarObjetivo() {
  if (!form.titulo || !form.descricao || !form.categoria || !form.dataLimite) {
    erro.value = 'Preencha título, descrição, categoria e data limite';
    return;
  }
  await api('/objetivos', {
    method: 'POST',
    body: {
      titulo: form.titulo,
      descricao: form.descricao,
      categoria: form.categoria,
      contexto: form.contexto,
      dataLimite: form.dataLimite.toISOString().slice(0, 10),
      valorAlvo: form.valorAlvo ?? undefined,
    },
  });
  dialogObjetivo.value = false;
  limparForm();
  await carregar();
}

// ---- aportes ----
const dialogAporte = ref(false);
const objetivoAtualId = ref<string | null>(null);
const valorAporte = ref<number | null>(null);
const objetivoAtual = computed(() => objetivos.value.find((o) => o.id === objetivoAtualId.value));

function abrirAporte(o: Objetivo) {
  objetivoAtualId.value = o.id;
  valorAporte.value = null;
  dialogAporte.value = true;
}

async function salvarAporte() {
  if (!valorAporte.value || valorAporte.value <= 0 || !objetivoAtualId.value) return;
  await api('/aportes', {
    method: 'POST',
    body: { objetivoId: objetivoAtualId.value, valor: valorAporte.value },
  });
  valorAporte.value = null;
  await carregar();
}

async function excluirAporte(id: string) {
  await api(`/aportes/${id}`, { method: 'DELETE' });
  await carregar();
}

// ---- utilitários ----
const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBR = (d: string) => new Date(d).toLocaleDateString('pt-BR', { timeZone: 'UTC' });

function sair() {
  auth.logout();
  navigateTo('/login');
}

async function excluirObjetivo(o: Objetivo) {
  if (!confirm(`Excluir "${o.titulo}" e todos os aportes dele?`)) return;
  await api(`/objetivos/${o.id}`, { method: 'DELETE' });
  await carregar();
}
</script>

<template>
  <div class="pagina">
    <header class="topo">
      <h1>Meus objetivos</h1>
      <div class="acoes">
        <Button label="Novo objetivo" icon="pi pi-plus" @click="dialogObjetivo = true" />
        <Button label="Sair" severity="secondary" text @click="sair" />
      </div>
    </header>

    <p v-if="!objetivos.length">Nenhum objetivo ainda. Crie o primeiro!</p>

    <div class="grade">
      <Card v-for="o in objetivos" :key="o.id">
        <template #title>{{ o.titulo }}</template>
        <template #subtitle>{{ o.categoria }} · {{ o.contexto }} · até {{ dataBR(o.dataLimite) }}</template>
        <template #content>
          <p>{{ o.descricao }}</p>
          <ProgressBar :value="Math.min(o.percentual ?? 0, 100)" />
          <p>
            {{ moeda(o.valorAtual) }}
            <span v-if="o.valorAlvo"> de {{ moeda(o.valorAlvo) }}</span>
          </p>
        </template>
        <template #footer>
            <div class="rodape">
                <Button label="Aportes" icon="pi pi-wallet" size="small" @click="abrirAporte(o)" />
                <Button icon="pi pi-trash" severity="danger" text size="small" @click="excluirObjetivo(o)" />
            </div>
        </template>
      </Card>
    </div>

    <Dialog v-model:visible="dialogObjetivo" modal header="Novo objetivo" :style="{ width: '28rem' }">
      <div class="campos">
        <InputText v-model="form.titulo" placeholder="Título" />
        <Textarea v-model="form.descricao" placeholder="Descrição" rows="3" />
        <Select v-model="form.categoria" :options="categorias" placeholder="Categoria" />
        <Select v-model="form.contexto" :options="contextos" placeholder="Contexto" />
        <DatePicker v-model="form.dataLimite" placeholder="Data limite" dateFormat="dd/mm/yy" />
        <InputNumber
          v-model="form.valorAlvo"
          mode="currency"
          currency="BRL"
          locale="pt-BR"
          placeholder="Valor alvo (opcional)"
        />
        <Message v-if="erro" severity="error" size="small">{{ erro }}</Message>
        <Button label="Salvar" @click="salvarObjetivo" />
      </div>
    </Dialog>

    <Dialog v-model:visible="dialogAporte" modal header="Aportes" :style="{ width: '28rem' }">
      <div class="campos" v-if="objetivoAtual">
        <strong>{{ objetivoAtual.titulo }}</strong>
        <InputNumber v-model="valorAporte" mode="currency" currency="BRL" locale="pt-BR" placeholder="Valor do aporte" />
        <Button label="Registrar aporte" icon="pi pi-plus" @click="salvarAporte" />
        <p v-if="!objetivoAtual.aportes.length">Nenhum aporte ainda.</p>
        <div v-for="a in objetivoAtual.aportes" :key="a.id" class="linha-aporte">
          <span>{{ moeda(a.valor) }} · {{ new Date(a.data).toLocaleDateString('pt-BR') }}</span>
          <Button icon="pi pi-trash" severity="danger" text size="small" @click="excluirAporte(a.id)" />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.pagina { max-width: 64rem; margin: 0 auto; padding: 2rem; }
.topo { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.acoes { display: flex; gap: 0.5rem; }
.grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr)); gap: 1rem; }
.campos { display: flex; flex-direction: column; gap: 1rem; }
.linha-aporte { display: flex; justify-content: space-between; align-items: center; }
.rodape { display: flex; justify-content: space-between; align-items: center; }
</style>