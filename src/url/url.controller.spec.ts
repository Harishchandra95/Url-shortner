import { Test, TestingModule } from '@nestjs/testing';
import { UrlController } from './url.controller';
import { UrlService } from './url.service';
import { CreateUrlDto } from './create-url.dto';
import type { Response } from 'express';

describe('UrlController', () => {
  let controller: UrlController;
  let service: Partial<Record<keyof UrlService, jest.Mock>>;

  const mockUrl = {
    id: 1,
    shortCode: 'abc123',
    originalUrl: 'https://example.com',
    clicks: 0,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    service = {
      createShortUrl: jest.fn().mockResolvedValue('abc123'),
      findByCode: jest.fn().mockResolvedValue(mockUrl),
      updateClicks: jest.fn().mockResolvedValue(undefined),
      getUrlStats: jest.fn().mockResolvedValue({ clicks: 0 }),
      getAllUrls: jest.fn().mockResolvedValue([mockUrl]),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UrlController],
      providers: [{ provide: UrlService, useValue: service }],
    }).compile();

    controller = module.get<UrlController>(UrlController);
  });

  // ✅ Constructor coverage
  it('should be defined and inject service', () => {
    expect(controller).toBeDefined();
    expect((controller as any).urlService).toBe(service);
  });

  describe('shorten', () => {
    it('should return a short URL', async () => {
      const dto: CreateUrlDto = { url: 'https://example.com', strategy: 'nanoid' };
      const result = await controller.shorten(dto);
      expect(result).toEqual({ shortUrl: 'http://localhost:3000/abc123' });
      expect(service.createShortUrl).toHaveBeenCalledWith(dto.url, dto.strategy);
    });
  });

  describe('getShortUrl', () => {
    it('should redirect if record found', async () => {
      const res = { redirect: jest.fn(), status: jest.fn().mockReturnThis(), send: jest.fn() } as unknown as Response;
      await controller.getShortUrl('abc123', res);
      expect(service.findByCode).toHaveBeenCalledWith('abc123');
      expect(service.updateClicks).toHaveBeenCalledWith('abc123');
      expect(res.redirect).toHaveBeenCalledWith(mockUrl.originalUrl);
    });

    it('should return 404 if record not found', async () => {
      service.findByCode = jest.fn().mockResolvedValue(null);
      const res = { redirect: jest.fn(), status: jest.fn().mockReturnThis(), send: jest.fn() } as unknown as Response;
      await controller.getShortUrl('invalid', res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.send).toHaveBeenCalledWith('URL not found');
    });
  });

  describe('getStats', () => {
    it('should return stats if found', async () => {
      const result = await controller.getStats('abc123');
      expect(service.getUrlStats).toHaveBeenCalledWith('abc123');
      expect(result).toEqual({ clicks: 0 });
    });

    it('should return error if not found', async () => {
      service.getUrlStats = jest.fn().mockResolvedValue(null);
      const result = await controller.getStats('invalid');
      expect(result).toEqual({ error: 'URL not found' });
    });
  });

  describe('getAll', () => {
    it('should return all URLs', async () => {
      const result = await controller.getAll();
      expect(service.getAllUrls).toHaveBeenCalled();
      expect(result).toEqual([mockUrl]);
    });
  });
});