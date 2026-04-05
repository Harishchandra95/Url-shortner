import { Test, TestingModule } from '@nestjs/testing';
import { UrlService } from './url.service';
import { Url } from './url.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { nanoid } from 'nanoid';

jest.mock('nanoid', () => ({ nanoid: jest.fn() }));

describe('UrlService', () => {
  let service: UrlService;
  let repo: jest.Mocked<Repository<Url>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UrlService,
        {
          provide: getRepositoryToken(Url),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            increment: jest.fn(),
            query: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UrlService>(UrlService);
    repo = module.get(getRepositoryToken(Url));
  });

  describe('generateUniqueCode', () => {
    it('should generate code from DB query', async () => {
      repo.query.mockResolvedValue([{ code: 'ab+c12' }]);
      const code = await service.generateUniqueCode();
      expect(code).toBe('abc12'); // sanitized and trimmed
    });
  });

  describe('createShortUrl', () => {
    it('should generate shortCode with nanoid strategy', async () => {
      (nanoid as jest.Mock).mockReturnValue('nano12');
      repo.create.mockReturnValue({} as Url);
      repo.save.mockResolvedValue({} as Url);

      const code = await service.createShortUrl('https://example.com', 'nanoid');
      expect(code).toBe('nano12');
      expect(repo.create).toHaveBeenCalledWith({ originalUrl: 'https://example.com', shortCode: 'nano12' });
      expect(repo.save).toHaveBeenCalled();
    });

    it('should generate shortCode with db strategy', async () => {
      jest.spyOn(service, 'generateUniqueCode').mockResolvedValue('db1234');
      repo.create.mockReturnValue({} as Url);
      repo.save.mockResolvedValue({} as Url);

      const code = await service.createShortUrl('https://example.com', 'db');
      expect(code).toBe('db1234');
      expect(repo.create).toHaveBeenCalledWith({ originalUrl: 'https://example.com', shortCode: 'db1234' });
      expect(repo.save).toHaveBeenCalled();
    });

    it('should default to db strategy if no strategy provided', async () => {
      jest.spyOn(service, 'generateUniqueCode').mockResolvedValue('db5678');
      repo.create.mockReturnValue({} as Url);
      repo.save.mockResolvedValue({} as Url);

      const code = await service.createShortUrl('https://example.com');
      expect(code).toBe('db5678');
    });
  });

  describe('getAllUrls', () => {
    it('should return all URLs', async () => {
      const urls: Url[] = [{ id: "1", shortCode: 'abc123', originalUrl: 'https://example.com', clicks: 0, createdAt: new Date() }];
      repo.find.mockResolvedValue(urls);
      const result = await service.getAllUrls();
      expect(result).toEqual(urls);
      expect(repo.find).toHaveBeenCalled();
    });
  });

  describe('getUrlStats', () => {
    it('should return clicks if URL exists', async () => {
      repo.findOne.mockResolvedValue({ clicks: 5 } as Url);
      const result = await service.getUrlStats('abc123');
      expect(result).toEqual({ clicks: 5 });
    });

    it('should return null if URL does not exist', async () => {
      repo.findOne.mockResolvedValue(null);
      const result = await service.getUrlStats('invalid');
      expect(result).toBeNull();
    });
  });

  describe('updateClicks', () => {
    it('should increment clicks', async () => {
      repo.increment.mockResolvedValue(undefined as any);
      await service.updateClicks('abc123');
      expect(repo.increment).toHaveBeenCalledWith({ shortCode: 'abc123' }, 'clicks', 1);
    });
  });

  describe('findByCode', () => {
    it('should return URL if found', async () => {
      const url = { id: "1", shortCode: 'abc123', originalUrl: 'https://example.com', clicks: 0, createdAt: new Date() } as Url;
      repo.findOne.mockResolvedValue(url);
      const result = await service.findByCode('abc123');
      expect(result).toEqual(url);
      expect(repo.findOne).toHaveBeenCalledWith({ where: { shortCode: 'abc123' } });
    });

    it('should return null if URL not found', async () => {
      repo.findOne.mockResolvedValue(null);
      const result = await service.findByCode('invalid');
      expect(result).toBeNull();
    });
  });
});