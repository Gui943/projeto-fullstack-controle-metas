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
            include: {
                aportes: { orderBy: { data: 'desc' } },
                submetas: {
                    orderBy: { titulo: 'asc' },
                    include: { aportes: { orderBy: { data: 'desc' } } },
                },
            },
        });

        const soma = (lista: { valor: number }[]) => lista.reduce((total, a) => total + a.valor, 0);

        return objetivos.map((o) => {
            const submetas = o.submetas.map((s) => {
                const valorAtual = soma(s.aportes);
                const percentual = s.valorAlvo ? Math.round((valorAtual / s.valorAlvo) * 100) : null;
                return { ...s, valorAtual, percentual };
            });

            const alvoDasSubmetas = submetas.reduce((total, s) => total + (s.valorAlvo ?? 0), 0);
            const valorAlvoCalculado = alvoDasSubmetas > 0;
            const valorAlvo = valorAlvoCalculado ? alvoDasSubmetas : o.valorAlvo;

            const valorAtual = soma(o.aportes) + submetas.reduce((total, s) => total + s.valorAtual, 0);
            const percentual = valorAlvo ? Math.round((valorAtual / valorAlvo) * 100) : null;
            const submetasConcluidas = submetas.filter((s) => s.concluidoEm).length;

            return { ...o, submetas, submetasConcluidas, valorAlvo, valorAlvoCalculado, valorAtual, percentual };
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

        const temSubmetasComValor =
            (await this.prisma.submeta.count({ where: { objetivoId: id, valorAlvo: { not: null } } })) > 0;

        return this.prisma.objetivo.update({
            where: { id },
            data: {
                titulo: dados.titulo,
                descricao: dados.descricao,
                categoria: dados.categoria,
                contexto: dados.contexto,
                dataLimite: dados.dataLimite ? new Date(dados.dataLimite) : undefined,
                valorAlvo: temSubmetasComValor ? undefined : dados.valorAlvo,
            },
        });
    }
}