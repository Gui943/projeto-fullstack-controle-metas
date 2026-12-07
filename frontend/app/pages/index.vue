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
  concluidoEm: string | null;
  submetas: Submeta[];
  valorAlvoCalculado: boolean;
  submetasConcluidas: number;
};
type Resumo = {
  ativos: number;
  concluidos: number;
  totalGuardado: number;
  totalAlvo: number;
  percentual: number | null;
};
type Submeta = {
  id: string;
  titulo: string;
  descricao: string;
  dataLimite: string | null;
  valorAlvo: number | null;
  valorAtual: number;
  percentual: number | null;
  aportes: Aporte[];
  concluidoEm: string | null;
};

const auth = useAuthStore();
const { api } = useApi();

const categorias = ['Viagem', 'Bens materiais', 'Reserva financeira', 'Equipamento de trabalho', 'Estudos', 'Outros'];
const contextos = ['pessoal', 'profissional'];

const objetivos = ref<Objetivo[]>([]);

const resumo = ref<Resumo | null>(null);

async function carregar() {
  objetivos.value = await api<Objetivo[]>('/objetivos');
  resumo.value = await api<Resumo>('/objetivos/resumo');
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
  const corpo = {
    titulo: form.titulo,
    descricao: form.descricao,
    categoria: form.categoria,
    contexto: form.contexto,
    dataLimite: iso(form.dataLimite),
    valorAlvo: form.valorAlvo ?? null,
  };
  if (editandoId.value) {
    await api(`/objetivos/${editandoId.value}`, { method: 'PATCH', body: corpo });
  } else {
    await api('/objetivos', { method: 'POST', body: corpo });
  }
  dialogObjetivo.value = false;
  limparForm();
  editandoId.value = null;
  await carregar();
}

const editandoId = ref<string | null>(null);

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const dialogSubmeta = ref(false);
const submetaObjetivoId = ref<string | null>(null);
const erroSub = ref('');
const formSub = reactive({
  titulo: '',
  descricao: '',
  dataLimite: null as Date | null,
  valorAlvo: null as number | null,
});

function abrirSubmeta(o: Objetivo) {
  submetaObjetivoId.value = o.id;
  formSub.titulo = '';
  formSub.descricao = '';
  formSub.dataLimite = null;
  formSub.valorAlvo = null;
  erroSub.value = '';
  dialogSubmeta.value = true;
}

async function salvarSubmeta() {
  if (!formSub.titulo || !formSub.descricao) {
    erroSub.value = 'Preencha título e descrição';
    return;
  }
  await api('/submetas', {
    method: 'POST',
    body: {
      objetivoId: submetaObjetivoId.value,
      titulo: formSub.titulo,
      descricao: formSub.descricao,
      dataLimite: formSub.dataLimite ? iso(formSub.dataLimite) : undefined,
      valorAlvo: formSub.valorAlvo ?? undefined,
    },
  });
  dialogSubmeta.value = false;
  await carregar();
}

async function excluirSubmeta(s: Submeta) {
  if (!confirm(`Excluir a submeta "${s.titulo}" e os aportes dela?`)) return;
  await api(`/submetas/${s.id}`, { method: 'DELETE' });
  await carregar();
}

const bloquearValor = computed(
  () => !!editandoId.value && !!objetivos.value.find((o) => o.id === editandoId.value)?.valorAlvoCalculado,
);

function abrirNovo() {
  limparForm();
  editandoId.value = null;
  dialogObjetivo.value = true;
}

function abrirEdicao(o: Objetivo) {
  const d = new Date(o.dataLimite);
  editandoId.value = o.id;
  form.titulo = o.titulo;
  form.descricao = o.descricao;
  form.categoria = o.categoria;
  form.contexto = o.contexto;
  form.dataLimite = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  form.valorAlvo = o.valorAlvo;
  erro.value = '';
  dialogObjetivo.value = true;
}

// ---- aportes ----
const dialogAporte = ref(false);
const objetivoAtualId = ref<string | null>(null);
const valorAporte = ref<number | null>(null);
const objetivoAtual = computed(() => objetivos.value.find((o) => o.id === objetivoAtualId.value));
const destinoAporte = ref('geral');

function abrirAporte(o: Objetivo) {
  objetivoAtualId.value = o.id;
  valorAporte.value = null;
  dialogAporte.value = true;
  destinoAporte.value = 'geral';
}

async function salvarAporte() {
  if (!valorAporte.value || valorAporte.value <= 0 || !objetivoAtualId.value) return;
  await api('/aportes', {
    method: 'POST',
    body:
      destinoAporte.value === 'geral'
        ? { objetivoId: objetivoAtualId.value, valor: valorAporte.value }
        : { submetaId: destinoAporte.value, valor: valorAporte.value },
  });
  valorAporte.value = null;
  await carregar();
}

const destinos = computed(() => [
  { nome: 'Objetivo (geral)', id: 'geral' },
  ...(objetivoAtual.value?.submetas ?? []).map((s) => ({ nome: s.titulo, id: s.id })),
]);

const historico = computed(() => {
  const o = objetivoAtual.value;
  if (!o) return [];
  return [
    ...o.aportes.map((a) => ({ ...a, destino: 'Geral' })),
    ...o.submetas.flatMap((s) => s.aportes.map((a) => ({ ...a, destino: s.titulo }))),
  ].sort((a, b) => b.data.localeCompare(a.data));
});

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

const aba = ref('Ativos');
const abas = ['Ativos', 'Concluídos'];
const ativos = computed(() => objetivos.value.filter((o) => !o.concluidoEm));
const concluidos = computed(() => objetivos.value.filter((o) => o.concluidoEm));
const filtroCategoria = ref<string | null>(null);
const filtroContexto = ref<string | null>(null);

const lista = computed(() =>
  (aba.value === 'Ativos' ? ativos.value : concluidos.value).filter(
    (o) =>
      (!filtroCategoria.value || o.categoria === filtroCategoria.value) &&
      (!filtroContexto.value || o.contexto === filtroContexto.value),
  ),
);

async function concluir(o: Objetivo) {
  await api(`/objetivos/${o.id}/concluir`, { method: 'PATCH' });
  await carregar();
}

async function reabrir(o: Objetivo) {
  await api(`/objetivos/${o.id}/reabrir`, { method: 'PATCH' });
  await carregar();
}

const escuro = ref(document.documentElement.classList.contains('app-dark'));

function alternarTema() {
  escuro.value = !escuro.value;
  document.documentElement.classList.toggle('app-dark', escuro.value);
  localStorage.setItem('tema', escuro.value ? 'escuro' : 'claro');
}

async function marcarSubmeta(s: Submeta, concluida: boolean) {
  await api(`/submetas/${s.id}/conclusao`, { method: 'PATCH', body: { concluida } });
  await carregar();
}
</script>

<template>
  <div class="pagina">
    <header class="topo">
      <h1>Meus objetivos</h1>
      <div class="acoes">
        <Button label="Novo objetivo" icon="pi pi-plus" @click="abrirNovo" />
        <Button
            :icon="escuro ? 'pi pi-sun' : 'pi pi-moon'"
            severity="secondary"
            text
            rounded
            @click="alternarTema"
        />
        <Button label="Sair" severity="secondary" text @click="sair" />
      </div>
    </header>

    <div v-if="resumo" class="resumo">
        <Card>
            <template #title>Total guardado</template>
            <template #content><strong>{{ moeda(resumo.totalGuardado) }}</strong></template>
        </Card>
        <Card>
            <template #title>Total das metas</template>
            <template #content>
            <strong>{{ moeda(resumo.totalAlvo) }}</strong>
            <ProgressBar :value="Math.min(resumo.percentual ?? 0, 100)" />
            </template>
        </Card>
        <Card>
            <template #title>Objetivos</template>
            <template #content>{{ resumo.ativos }} ativos · {{ resumo.concluidos }} concluídos</template>
        </Card>
    </div>

    <div class="filtros">
        <SelectButton v-model="aba" :options="abas" :allowEmpty="false" />
        <Select v-model="filtroCategoria" :options="categorias" placeholder="Todas as categorias" showClear />
        <Select v-model="filtroContexto" :options="contextos" placeholder="Pessoal e profissional" showClear />
    </div>

    <p v-if="!lista.length">
        {{ aba === 'Ativos' ? 'Nenhum objetivo ativo. Crie o primeiro!' : 'Nenhum objetivo concluído ainda.' }}
    </p>

    <div class="grade">
      <Card v-for="o in lista" :key="o.id">
        <template #title>{{ o.titulo }}</template>
        <template #subtitle>{{ o.categoria }} · {{ o.contexto }} · até {{ dataBR(o.dataLimite) }}</template>
        <template #content>
          <p>{{ o.descricao }}</p>
          <ProgressBar :value="Math.min(o.percentual ?? 0, 100)" />
          <p>
            {{ moeda(o.valorAtual) }}
            <span v-if="o.valorAlvo"> de {{ moeda(o.valorAlvo) }}</span>
          </p>
          <small v-if="o.valorAlvoCalculado">Meta calculada pela soma das submetas</small>
            <div v-if="o.submetas.length" class="submetas">
                <small>Submetas concluídas: {{ o.submetasConcluidas }} de {{ o.submetas.length }}</small>
                <ProgressBar :value="Math.round((o.submetasConcluidas / o.submetas.length) * 100)">
                    {{ o.submetasConcluidas }}/{{ o.submetas.length }}
                </ProgressBar>
                <div v-for="s in o.submetas" :key="s.id" class="submeta">
                    <div class="submeta-topo">
                    <div class="submeta-titulo">
                        <Checkbox :modelValue="!!s.concluidoEm" binary @update:modelValue="marcarSubmeta(s, $event)" />
                        <strong :class="{ feita: s.concluidoEm }">{{ s.titulo }}</strong>
                    </div>
                    <Button icon="pi pi-times" severity="danger" text size="small" @click="excluirSubmeta(s)" />
                    </div>
                    <ProgressBar v-if="s.valorAlvo" :value="Math.min(s.percentual ?? 0, 100)" />
                    <small>
                    {{ moeda(s.valorAtual) }}<span v-if="s.valorAlvo"> de {{ moeda(s.valorAlvo) }}</span>
                    </small>
                </div>
            </div>
          <p v-if="o.concluidoEm">Concluído em {{ new Date(o.concluidoEm).toLocaleDateString('pt-BR') }}</p>
        </template>
        <template #footer>
            <div class="rodape">
                <div class="acoes">
                <Button v-if="!o.concluidoEm" label="Aportes" icon="pi pi-wallet" size="small" @click="abrirAporte(o)" />
                <Button v-if="!o.concluidoEm" label="Concluir" icon="pi pi-check" severity="success" size="small" outlined @click="concluir(o)" />
                <Button v-if="!o.concluidoEm" label="Submeta" icon="pi pi-plus" severity="secondary" size="small" outlined @click="abrirSubmeta(o)" />
                <Button v-else label="Reabrir" icon="pi pi-replay" severity="secondary" size="small" outlined @click="reabrir(o)" />
                <Button v-if="!o.concluidoEm" icon="pi pi-pencil" severity="secondary" text size="small" @click="abrirEdicao(o)" />
                </div>
                <Button icon="pi pi-trash" severity="danger" text size="small" @click="excluirObjetivo(o)" />
            </div>
        </template>
      </Card>
    </div>

    <Dialog v-model:visible="dialogObjetivo" modal :header="editandoId ? 'Editar objetivo' : 'Novo objetivo'" :style="{ width: '28rem' }">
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
          :disabled="bloquearValor"
        />
        <small v-if="bloquearValor">Calculado pela soma das submetas</small>
        <Message v-if="erro" severity="error" size="small">{{ erro }}</Message>
        <Button label="Salvar" @click="salvarObjetivo" />
      </div>
    </Dialog>

    <Dialog v-model:visible="dialogAporte" modal header="Aportes" :style="{ width: '28rem' }">
        <div class="campos" v-if="objetivoAtual">
            <strong>{{ objetivoAtual.titulo }}</strong>
            <Select v-model="destinoAporte" :options="destinos" optionLabel="nome" optionValue="id" />
            <InputNumber v-model="valorAporte" mode="currency" currency="BRL" locale="pt-BR" placeholder="Valor do aporte" />
            <Button label="Registrar aporte" icon="pi pi-plus" @click="salvarAporte" />
            <p v-if="!historico.length">Nenhum aporte ainda.</p>
            <div v-for="a in historico" :key="a.id" class="linha-aporte">
            <span>{{ moeda(a.valor) }} · {{ a.destino }} · {{ new Date(a.data).toLocaleDateString('pt-BR') }}</span>
            <Button icon="pi pi-trash" severity="danger" text size="small" @click="excluirAporte(a.id)" />
            </div>
        </div>
    </Dialog>
    <Dialog v-model:visible="dialogSubmeta" modal header="Nova submeta" :style="{ width: '28rem' }">
        <div class="campos">
            <InputText v-model="formSub.titulo" placeholder="Título" />
            <Textarea v-model="formSub.descricao" placeholder="Descrição" rows="3" />
            <DatePicker v-model="formSub.dataLimite" placeholder="Data limite (opcional)" dateFormat="dd/mm/yy" />
            <InputNumber v-model="formSub.valorAlvo" mode="currency" currency="BRL" locale="pt-BR" placeholder="Valor alvo (opcional)" />
            <Message v-if="erroSub" severity="error" size="small">{{ erroSub }}</Message>
            <Button label="Salvar submeta" @click="salvarSubmeta" />
        </div>
    </Dialog>
  </div>
</template>

<style scoped>
.pagina { max-width: 64rem; margin: 0 auto; padding: 2rem; }
.topo { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr)); gap: 1rem; align-items: start; }
.campos { display: flex; flex-direction: column; gap: 1rem; }
.linha-aporte { display: flex; justify-content: space-between; align-items: center; }
.rodape { display: flex; justify-content: space-between; align-items: center; }
.filtros { display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center; margin-bottom: 1rem; }
.resumo { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
.acoes { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.submetas { display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1rem; }
.submeta { border-top: 1px solid var(--p-content-border-color); padding-top: 0.5rem; }
.submeta-topo { display: flex; justify-content: space-between; align-items: center; }
.submeta-titulo { display: flex; align-items: center; gap: 0.5rem; }
.feita { text-decoration: line-through; opacity: 0.6; }
</style>