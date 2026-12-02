import { Module } from '@nestjs/common';
import { AportesController } from './aportes.controller.js';
import { AportesService } from './aportes.service.js';

@Module({
  controllers: [AportesController],
  providers: [AportesService],
})
export class AportesModule {} 