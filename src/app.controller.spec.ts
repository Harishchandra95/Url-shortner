import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: Partial<Record<keyof AppService, jest.Mock>>;

  beforeEach(async () => {
    // Mock AppService
    appService = {
      getHello: jest.fn().mockReturnValue('Hello World!'),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: appService }],
    }).compile();

    appController = module.get<AppController>(AppController);
  });

  // ✅ Constructor coverage
  it('should be defined', () => {
    expect(appController).toBeDefined();
    // Also check that appService is injected
    expect((appController as any).appService).toBe(appService);
  });

  describe('getHello', () => {
    it('should return "Hello World!"', () => {
      const result = appController.getHello();
      expect(result).toBe('Hello World!');
      expect(appService.getHello).toHaveBeenCalled();
    });
  });
});