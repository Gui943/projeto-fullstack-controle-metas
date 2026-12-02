import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAporteDto } from './dto/create-aporte.dto.js';

@Injectable()
export class AportesService {
  constructor(private readonly prisma: PrismaService) {}

  async criar(usuarioId: string, dados: CreateAporteDto) {
    if (typeof dados.valor !== 'number' || dados.valor <= 0) {
      throw new BadRequestException('Valor deve ser um número maior que zero');
    }

    const objetivo = await this.prisma.objetivo.findFirst({
      where: { id: dados.objetivoId, usuarioId },
    });
    if (!objetivo) {
      throw new NotFoundException('Objetivo não encontrado');
    }

    return this.prisma.aporte.create({
      data: { objetivoId: dados.objetivoId, valor: dados.valor },
    });
  }

  async excluir(usuarioId: string, id: string) {
    const aporte = await this.prisma.aporte.findFirst({
      where: { id, objetivo: { usuarioId } },
    });
    if (!aporte) {
      throw new NotFoundException('Aporte não encontrado');
    }

    await this.prisma.aporte.delete({ where: { id } });
    return { removido: true };
  }
}