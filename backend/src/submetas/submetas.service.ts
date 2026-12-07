import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSubmetaDto } from './dto/create-submeta.dto.js';

@Injectable()
export class SubmetasService {
    constructor(private readonly prisma: PrismaService) { }

    async criar(usuarioId: string, dados: CreateSubmetaDto) {
        const objetivo = await this.prisma.objetivo.findFirst({
            where: { id: dados.objetivoId, usuarioId },
        });
        if (!objetivo) {
            throw new NotFoundException('Objetivo não encontrado');
        }

        return this.prisma.submeta.create({
            data: {
                objetivoId: dados.objetivoId,
                titulo: dados.titulo,
                descricao: dados.descricao,
                dataLimite: dados.dataLimite ? new Date(dados.dataLimite) : null,
                valorAlvo: dados.valorAlvo ?? null,
            },
        });
    }

    async excluir(usuarioId: string, id: string) {
        const submeta = await this.prisma.submeta.findFirst({
            where: { id, objetivo: { usuarioId } },
        });
        if (!submeta) {
            throw new NotFoundException('Submeta não encontrada');
        }

        await this.prisma.$transaction([
            this.prisma.aporte.deleteMany({ where: { submetaId: id } }),
            this.prisma.submeta.delete({ where: { id } }),
        ]);
        return { removido: true };
    }

    async definirConclusao(usuarioId: string, id: string, concluida: boolean) {
        const submeta = await this.prisma.submeta.findFirst({
            where: { id, objetivo: { usuarioId } },
        });
        if (!submeta) {
            throw new NotFoundException('Submeta não encontrada');
        }
        return this.prisma.submeta.update({
            where: { id },
            data: { concluidoEm: concluida ? new Date() : null },
        });
    }
}