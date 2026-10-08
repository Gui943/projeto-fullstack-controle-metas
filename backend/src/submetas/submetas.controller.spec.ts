import { Test, TestingModule } from '@nestjs/testing';
import { SubmetasController } from './submetas.controller';

describe('SubmetasController', () => {
  let controller: SubmetasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubmetasController],
    }).compile();

    controller = module.get<SubmetasController>(SubmetasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
