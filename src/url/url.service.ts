import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Url } from './url.entity';
import { nanoid } from 'nanoid';

@Injectable()
export class UrlService {
  constructor(
    @InjectRepository(Url)
    private repo: Repository<Url>,
  ) {}

  async generateUniqueCode(): Promise<string> {
    // 👉 DB-based random generator
    const result = await this.repo.query(`
       SELECT encode(gen_random_bytes(6), 'base64') as code
    `);
    return result[0].code
      .replace(/[^a-zA-Z0-9]/g, '') // remove unsafe chars
      .substring(0, 6);
  }

  async createShortUrl(
    originalUrl: string,
    strategy?: 'nanoid' | 'db',
  ): Promise<string> {
    let shortCode: string;

    if (strategy === 'nanoid') {
      shortCode = nanoid(6);
    } else {
      shortCode = await this.generateUniqueCode();
    }

    const url = this.repo.create({
      originalUrl,
      shortCode,
    });

    await this.repo.save(url);

    return shortCode;
  }
  async getAllUrls(): Promise<Url[]> {
    return this.repo.find();
  }
  async getUrlStats(code: string): Promise<{ clicks: number } | null> {
    const url = await this.repo.findOne({ where: { shortCode: code } });
    if (!url) return null;
    return { clicks: url.clicks };
  }

  async updateClicks(code: string): Promise<void> {
    await this.repo.increment({ shortCode: code }, 'clicks', 1);
  }

  async findByCode(code: string): Promise<Url | null> {
    return this.repo.findOne({ where: { shortCode: code } });
  }
}
