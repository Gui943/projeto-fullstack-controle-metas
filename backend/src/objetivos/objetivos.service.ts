import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateObjetivoDto } from './dto/create-objetivo.dto.js';
import { UpdateObjetivoDto } from './dto/update-objetivo.dto.js';

@Injectable()
export class ObjetivosService {
    constructor(private readonly prisma: PrismaService) { }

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

    async listar(usuarioId: string) {
        const objetivos = await this.prisma.objetivo.findMany({
            where: { usuarioId },
            orderBy: { dataLimite: 'asc' },
            include: { aportes: { orderBy: { data: 'desc' } } },
        });

        return objetivos.map((o) => {
            const valorAtual = o.aportes.reduce((soma, a) => soma + a.valor, 0);
            const percentual = o.valorAlvo
                ? Math.round((valorAtual / o.valorAlvo) * 100)
                : null;
            return { ...o, valorAtual, percentual };
        });
    }

    async excluir(usuarioId: string, id: string) {
        const objetivo = await this.prisma.objetivo.findFirst({ where: { id, usuarioId } });
        if (!objetivo) {
            throw new NotFoundException('Objetivo não encontrado');
        }

        await this.prisma.$transaction([
            this.prisma.aporte.deleteMany({
                where: { OR: [{ objetivoId: id }, { submeta: { objetivoId: id } }] },
            }),
            this.prisma.submeta.deleteMany({ where: { objetivoId: id } }),
            this.prisma.objetivo.delete({ where: { id } }),
        ]);
        return { removido: true };
    }

    concluir(usuarioId: string, id: string) {
        return this.alterarConclusao(usuarioId, id, new Date());
    }

    reabrir(usuarioId: string, id: string) {
        return this.alterarConclusao(usuarioId, id, null);
    }

    private async alterarConclusao(usuarioId: string, id: string, quando: Date | null) {
        const objetivo = await this.prisma.objetivo.findFirst({ where: { id, usuarioId } });
        if (!objetivo) {
            throw new NotFoundException('Objetivo não encontrado');
        }
        return this.prisma.objetivo.update({ where: { id }, data: { concluidoEm: quando } });
    }

    async resumo(usuarioId: string) {
        const objetivos = await this.listar(usuarioId);
        const ativos = objetivos.filter((o) => !o.concluidoEm);
        const comAlvo = ativos.filter((o) => o.valorAlvo);

        const totalGuardado = ativos.reduce((soma, o) => soma + o.valorAtual, 0);
        const totalAlvo = comAlvo.reduce((soma, o) => soma + (o.valorAlvo ?? 0), 0);
        const guardadoComAlvo = comAlvo.reduce((soma, o) => soma + o.valorAtual, 0);

        return {
            ativos: ativos.length,
            concluidos: objetivos.length - ativos.length,
            totalGuardado,
            totalAlvo,
            percentual: totalAlvo ? Math.round((guardadoComAlvo / totalAlvo) * 100) : null,
        };
    }
    
    async atualizar(usuarioId: string, id: string, dados: UpdateObjetivoDto) {
        const objetivo = await this.prisma.objetivo.findFirst({ where: { id, usuarioId } });
        if (!objetivo) {
            throw new NotFoundException('Objetivo não encontrado');
        }

        return this.prisma.objetivo.update({
            where: { id },
            data: {
                titulo: dados.titulo,
                descricao: dados.descricao,
                categoria: dados.categoria,
                contexto: dados.contexto,
                dataLimite: dados.dataLimite ? new Date(dados.dataLimite) : undefined,
                valorAlvo: dados.valorAlvo,
            },
        });
    }
}