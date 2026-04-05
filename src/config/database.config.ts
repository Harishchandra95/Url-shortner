import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const getDatabaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'url_shortener',
  entities: [__dirname + '/../**/*.entity.{ts,js}'],
  autoLoadEntities: true,

  synchronize: process.env.DB_SYNC === 'true',

  logging: process.env.NODE_ENV === 'production' ? ['error'] : ['query', 'error'],

  ssl:
    process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: false }
      : false,

  extra: {
    max: 10, // connection pool
  },
});