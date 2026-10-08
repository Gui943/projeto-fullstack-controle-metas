import { Test, TestingModule } from '@nestjs/testing';
import { ObjetivosService } from './objetivos.service';

describe('ObjetivosService', () => {
  let service: ObjetivosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ObjetivosService],
    }).compile();

    service = module.get<ObjetivosService>(ObjetivosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
