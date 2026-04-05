import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

const server = app.getHttpServer();
console.log(server._events.request._router?.stack); // debug routes
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
