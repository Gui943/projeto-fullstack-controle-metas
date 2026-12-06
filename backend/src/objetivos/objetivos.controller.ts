import { Body, Controller, Get, Post, Req, UseGuards, Delete, Param, Patch } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { ObjetivosService } from './objetivos.service.js';
import { CreateObjetivoDto } from './dto/create-objetivo.dto.js';
import { UpdateObjetivoDto } from './dto/update-objetivo.dto.js';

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
  @Patch(':id/concluir')
  concluir(@Req() req: RequisicaoAutenticada, @Param('id') id: string) {
    return this.service.concluir(req.usuario.sub, id);
  }
  @Patch(':id/reabrir')
  reabrir(@Req() req: RequisicaoAutenticada, @Param('id') id: string) {
    return this.service.reabrir(req.usuario.sub, id);
  }
  @Get('resumo')
  resumo(@Req() req: RequisicaoAutenticada) {
    return this.service.resumo(req.usuario.sub);
  }
  @Patch(':id')
  atualizar(
    @Req() req: RequisicaoAutenticada,
    @Param('id') id: string,
    @Body() dados: UpdateObjetivoDto,
  ) {
    return this.service.atualizar(req.usuario.sub, id, dados);
  }
}