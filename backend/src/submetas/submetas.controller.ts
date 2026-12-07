import { Body, Controller, Delete, Param, Post, Req, UseGuards, Patch } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { SubmetasService } from './submetas.service.js';
import { CreateSubmetaDto } from './dto/create-submeta.dto.js';

type RequisicaoAutenticada = { usuario: { sub: string } };

@UseGuards(AuthGuard)
@Controller('submetas')
export class SubmetasController {
  constructor(private readonly service: SubmetasService) {}

  @Post()
  criar(@Req() req: RequisicaoAutenticada, @Body() dados: CreateSubmetaDto) {
    return this.service.criar(req.usuario.sub, dados);
  }
  @Delete(':id')
  excluir(@Req() req: RequisicaoAutenticada, @Param('id') id: string) {
    return this.service.excluir(req.usuario.sub, id);
  }
  @Patch(':id/conclusao')
conclusao(
  @Req() req: RequisicaoAutenticada,
  @Param('id') id: string,
  @Body() dados: { concluida: boolean },
) {
  return this.service.definirConclusao(req.usuario.sub, id, dados.concluida === true);
}
}