import { Controller, Post, Body, Get, Param, Res } from '@nestjs/common';
import { UrlService } from './url.service';
import type { Response } from 'express'; // ✅ FIXED
import { CreateUrlDto } from './create-url.dto';

@Controller()
export class UrlController {
  constructor(private readonly urlService: UrlService) {}
  @Get('all')
  async getAll() {
    return this.urlService.getAllUrls();
  }
  @Post('shorten')
  async shorten(@Body() body: CreateUrlDto) {
    const code = await this.urlService.createShortUrl(body.url, body.strategy);

    return {
      shortUrl: `http://localhost:3000/${code}`,
    };
  }

  @Get(':code')
  async getShortUrl(@Param('code') code: string, @Res() res: Response) {
    const record = await this.urlService.findByCode(code);

    if (!record) {
      return res.status(404).send('URL not found');
    }

    await this.urlService.updateClicks(code); // Increment click count

    return res.redirect(record.originalUrl);
  }

  @Get('stats/:code')
  async getStats(@Param('code') code: string) {
    const stats = await this.urlService.getUrlStats(code);
    if (!stats) {
      return { error: 'URL not found' };
    }
    return stats;
  }
}
