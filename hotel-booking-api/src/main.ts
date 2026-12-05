import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // whitelist: true supprime tout champ absent du DTO et transform: true convertit les données reçues vers les types du DTO
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true}));
  app.enableCors({ origin: 'http://localhost:5173' });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();


// système de fichiers de logs