import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateObjetivoDto } from './dto/create-objetivo.dto.js';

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
}