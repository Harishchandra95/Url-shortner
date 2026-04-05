import { Test, TestingModule } from '@nestjs/testing';
import { UrlController } from './url.controller';
import { UrlService } from './url.service';

describe('UrlController', () => {
  let controller: UrlController;
  let service: jest.Mocked<UrlService>;

  const mockUrlService = {
    createShortUrl: jest.fn(),
    findByCode: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UrlController],
      providers: [
        {
          provide: UrlService,
          useValue: mockUrlService,
        },
      ],
    }).compile();

    controller = module.get<UrlController>(UrlController);
    service = module.get(UrlService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // =========================
  // POST /shorten
  // =========================
  describe('shorten', () => {
    it('should return short url', async () => {
      service.createShortUrl.mockResolvedValue('abc123');

      const result = await controller.shorten({
        url: 'https://google.com',
        strategy: 'nanoid',
      });

      expect(result).toEqual({
        shortUrl: 'http://localhost:3000/abc123',
      });

      expect(service.createShortUrl).toHaveBeenCalledWith(
        'https://google.com',
        'nanoid',
      );
    });
  });

  // =========================
  // GET /:code (redirect)
  // =========================
  describe('redirect', () => {
    it('should redirect to original url', async () => {
      service.findByCode.mockResolvedValue({
        originalUrl: 'https://google.com',
        shortCode: 'abc123',
      } as any);

      const mockRes = {
        redirect: jest.fn(),
      } as any;

      await controller.redirect('abc123', mockRes);

      expect(service.findByCode).toHaveBeenCalledWith('abc123');
      expect(mockRes.redirect).toHaveBeenCalledWith('https://google.com');
    });

    it('should return 404 if url not found', async () => {
      service.findByCode.mockResolvedValue(null);

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      } as any;

      await controller.redirect('invalid', mockRes);

      expect(service.findByCode).toHaveBeenCalledWith('invalid');
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.send).toHaveBeenCalledWith('URL not found');
    });
  });
});