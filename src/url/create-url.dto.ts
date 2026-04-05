import { IsUrl, IsOptional, IsIn } from 'class-validator';

export class CreateUrlDto {
  @IsUrl()
  declare url: string;

  @IsOptional()
  @IsIn(['nanoid', 'db'])
  declare strategy?: 'nanoid' | 'db';
}