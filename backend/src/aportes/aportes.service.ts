import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAporteDto } from './dto/create-aporte.dto.js';

@Injectable()
export class AportesService {
  constructor(private readonly prisma: PrismaService) { }

  async criar(usuarioId: string, dados: CreateAporteDto) {
    const { objetivoId, submetaId, valor } = dados;

    if (typeof valor !== 'number' || valor <= 0) {
      throw new BadRequestException('Valor deve ser um número maior que zero');
    }
    if ((objetivoId && submetaId) || (!objetivoId && !submetaId)) {
      throw new BadRequestException('Informe o objetivo OU a submeta, nunca os dois');
    }

    if (submetaId) {
      const submeta = await this.prisma.submeta.findFirst({
        where: { id: submetaId, objetivo: { usuarioId } },
      });
      if (!submeta) {
        throw new NotFoundException('Submeta não encontrada');
      }
      return this.prisma.aporte.create({ data: { submetaId, valor } });
    }

    const objetivo = await this.prisma.objetivo.findFirst({
      where: { id: objetivoId as string, usuarioId },
    });
    if (!objetivo) {
      throw new NotFoundException('Objetivo não encontrado');
    }
    return this.prisma.aporte.create({ data: { objetivoId, valor } });
  }

  async excluir(usuarioId: string, id: string) {
    const aporte = await this.prisma.aporte.findFirst({
      where: {
        id,
        OR: [{ objetivo: { usuarioId } }, { submeta: { objetivo: { usuarioId } } }],
      },
    });
    if (!aporte) {
      throw new NotFoundException('Aporte não encontrado');
    }

    await this.prisma.aporte.delete({ where: { id } });
    return { removido: true };
  }
}