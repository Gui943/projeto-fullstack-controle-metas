import { Body, Controller, Delete, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { AportesService } from './aportes.service.js';
import { CreateAporteDto } from './dto/create-aporte.dto.js';

type RequisicaoAutenticada = { usuario: { sub: string } };

@UseGuards(AuthGuard)
@Controller('aportes')
export class AportesController {
  constructor(private readonly service: AportesService) {}

  @Post()
  criar(@Req() req: RequisicaoAutenticada, @Body() dados: CreateAporteDto) {
    return this.service.criar(req.usuario.sub, dados);
  }

  @Delete(':id')
  excluir(@Req() req: RequisicaoAutenticada, @Param('id') id: string) {
    return this.service.excluir(req.usuario.sub, id);
  }
}