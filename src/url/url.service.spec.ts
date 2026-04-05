import { Test, TestingModule } from '@nestjs/testing';
import { UrlService } from './url.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Url } from './url.entity';
import { Repository } from 'typeorm';

describe('UrlService', () => {
  let service: UrlService;
  let repo: jest.Mocked<Repository<Url>>;

  const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    query: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UrlService,
        {
          provide: getRepositoryToken(Url),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<UrlService>(UrlService);
    repo = module.get(getRepositoryToken(Url));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // =========================
  // generateUniqueCode
  // =========================
  describe('generateUniqueCode', () => {
    it('should generate sanitized 6-char code from DB', async () => {
      repo.query.mockResolvedValue([{ code: 'ab+c/12==' }]);

      const result = await service.generateUniqueCode();

      expect(result).toBe('abc12'); // cleaned + truncated
      expect(repo.query).toHaveBeenCalled();
    });
  });

  // =========================
  // createShortUrl - nanoid
  // =========================
  describe('createShortUrl (nanoid)', () => {
    it('should create short url using nanoid', async () => {
      repo.create.mockReturnValue({} as Url);
      repo.save.mockResolvedValue({} as Url);

      const result = await service.createShortUrl(
        'https://google.com',
        'nanoid',
      );

      expect(result).toBe('nano123');
      expect(repo.create).toHaveBeenCalledWith({
        originalUrl: 'https://google.com',
        shortCode: 'nano123',
      });
      expect(repo.save).toHaveBeenCalled();
    });
  });

  // =========================
  // createShortUrl - DB
  // =========================
  describe('createShortUrl (db)', () => {
    it('should create short url using DB strategy', async () => {
      jest.spyOn(service, 'generateUniqueCode').mockResolvedValue('db1234');

      repo.create.mockReturnValue({} as Url);
      repo.save.mockResolvedValue({} as Url);

      const result = await service.createShortUrl('https://google.com', 'db');

      expect(result).toBe('db1234');
      expect(service.generateUniqueCode).toHaveBeenCalled();
      expect(repo.create).toHaveBeenCalledWith({
        originalUrl: 'https://google.com',
        shortCode: 'db1234',
      });
    });
  });

  // =========================
  // findByCode
  // =========================
  describe('findByCode', () => {
    it('should return url if found', async () => {
      const mockUrl = {
        originalUrl: 'https://google.com',
        shortCode: 'abc123',
      } as Url;

      repo.findOne.mockResolvedValue(mockUrl);

      const result = await service.findByCode('abc123');

      expect(result).toEqual(mockUrl);
      expect(repo.findOne).toHaveBeenCalledWith({
        where: { shortCode: 'abc123' },
      });
    });

    it('should return null if not found', async () => {
      repo.findOne.mockResolvedValue(null);

      const result = await service.findByCode('invalid');

      expect(result).toBeNull();
    });
  });

  // =========================
  // generateUniqueCode - edge cases
  // =========================
  describe('generateUniqueCode edge cases', () => {
    it('should handle empty string from DB', async () => {
      repo.query.mockResolvedValue([{ code: '' }]);

      const result = await service.generateUniqueCode();

      expect(result).toBe('');
    });

    it('should handle code shorter than 6 chars', async () => {
      repo.query.mockResolvedValue([{ code: 'abc' }]);

      const result = await service.generateUniqueCode();

      expect(result).toBe('abc');
    });

    it('should remove all special characters', async () => {
      repo.query.mockResolvedValue([{ code: '++//==' }]);

      const result = await service.generateUniqueCode();

      expect(result).toBe('');
    });

    it('should truncate long cleaned string to 6 chars', async () => {
      repo.query.mockResolvedValue([{ code: 'abcdef123456' }]);

      const result = await service.generateUniqueCode();

      expect(result).toBe('abcdef');
    });
  });
});
