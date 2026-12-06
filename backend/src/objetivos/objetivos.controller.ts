import { Body, Controller, Get, Post, Req, UseGuards, Delete, Param } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { ObjetivosService } from './objetivos.service.js';
import { CreateObjetivoDto } from './dto/create-objetivo.dto.js';

type RequisicaoAutenticada = { usuario: { sub: string } };

@UseGuards(AuthGuard)
@Controller('objetivos')
export class ObjetivosController {
  constructor(private readonly service: ObjetivosService) { }

  @Post()
  criar(@Req() req: RequisicaoAutenticada, @Body() dados: CreateObjetivoDto) {
    return this.service.criar(req.usuario.sub, dados);
  }

  @Get()
  listar(@Req() req: RequisicaoAutenticada) {
    return this.service.listar(req.usuario.sub);
  }
  @Delete(':id')
  excluir(@Req() req: RequisicaoAutenticada, @Param('id') id: string) {
    return this.service.excluir(req.usuario.sub, id);
  }
}