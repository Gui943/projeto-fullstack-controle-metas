import { Module } from '@nestjs/common';
import { SubmetasService } from './submetas.service.js';
import { SubmetasController } from './submetas.controller.js';

@Module({
  providers: [SubmetasService],
  controllers: [SubmetasController]
})
export class SubmetasModule {}
