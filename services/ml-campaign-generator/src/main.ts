import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  const port = process.env.PORT || 3010;
  await app.listen(port);

  console.log(`🌍 ML Campaign Generator Service running on port ${port}`);
  console.log(`📝 Supporting 50+ languages with AI-powered transcreation`);
}

bootstrap();
