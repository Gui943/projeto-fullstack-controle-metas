import { Module } from '@nestjs/common';
import { AportesService } from './aportes.service.js';
import { AportesController } from './aportes.controller.js';

@Module({
  providers: [AportesService],
  controllers: [AportesController]
})
export class AportesModule {}
