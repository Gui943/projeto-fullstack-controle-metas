import { Module } from '@nestjs/common';
import { AportesService } from './aportes.service';
import { AportesController } from './aportes.controller';

@Module({
  providers: [AportesService],
  controllers: [AportesController]
})
export class AportesModule {}
