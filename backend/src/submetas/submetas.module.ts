import { Module } from '@nestjs/common';
import { SubmetasService } from './submetas.service';
import { SubmetasController } from './submetas.controller';

@Module({
  providers: [SubmetasService],
  controllers: [SubmetasController]
})
export class SubmetasModule {}
