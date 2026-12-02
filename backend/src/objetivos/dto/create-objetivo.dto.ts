export class CreateObjetivoDto {
  titulo!: string;
  descricao!: string;
  categoria!: string;
  contexto!: string;
  dataLimite!: string;
  valorAlvo?: number;
}