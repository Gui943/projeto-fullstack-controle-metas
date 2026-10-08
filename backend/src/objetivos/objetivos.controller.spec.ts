import { Test, TestingModule } from '@nestjs/testing';
import { ObjetivosController } from './objetivos.controller';

describe('ObjetivosController', () => {
  let controller: ObjetivosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ObjetivosController],
    }).compile();

    controller = module.get<ObjetivosController>(ObjetivosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
