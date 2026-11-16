import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';

@Controller('usuarios')
export class UsuariosController {
    constructor(private readonly service: UsuariosService) { }

    @Post()
    criar(@Body() dados: CreateUsuarioDto) {
        return this.service.criar(dados);
    }

    @UseGuards(AuthGuard)
    @Get('me')
    me(@Req() req: { usuario: { sub: string; email: string } }) {
        return req.usuario;
    }
}