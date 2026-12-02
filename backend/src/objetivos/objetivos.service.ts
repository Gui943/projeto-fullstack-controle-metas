import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateObjetivoDto } from './dto/create-objetivo.dto.js';

@Injectable()
export class ObjetivosService {
  constructor(private readonly prisma: PrismaService) {}

  criar(usuarioId: string, dados: CreateObjetivoDto) {
    return this.prisma.objetivo.create({
      data: {
        usuarioId,
        titulo: dados.titulo,
        descricao: dados.descricao,
        categoria: dados.categoria,
        contexto: dados.contexto,
        dataLimite: new Date(dados.dataLimite),
        valorAlvo: dados.valorAlvo,
      },
    });
  }

  listar(usuarioId: string) {
    return this.prisma.objetivo.findMany({
      where: { usuarioId },
      orderBy: { dataLimite: 'asc' },
    });
  }
}