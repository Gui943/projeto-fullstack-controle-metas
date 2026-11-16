import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';

@Injectable()
export class UsuariosService {
    constructor(private readonly prisma: PrismaService) { }

    async criar(dados: CreateUsuarioDto) {
        const existente = await this.prisma.usuario.findUnique({
            where: { email: dados.email },
        });
        if (existente) {
            throw new ConflictException('E-mail já cadastrado');
        }

        const senhaHash = await bcrypt.hash(dados.senha, 10);

        return this.prisma.usuario.create({
            data: { nome: dados.nome, email: dados.email, senha: senhaHash },
            select: { id: true, nome: true, email: true, createdAt: true },
        });
    }
    buscarPorEmail(email: string) {
        return this.prisma.usuario.findUnique({ where: { email } });
    }
}
