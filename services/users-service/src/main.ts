import * as dotenv from 'dotenv';

// Load environment variables FIRST, before any other imports
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  try {
    console.log('🚀 Starting Users Service...');
    console.log('📦 Loading environment variables...');
    console.log(`   DB_HOST: ${process.env.DB_HOST || 'not set'}`);
    console.log(`   DB_PORT: ${process.env.DB_PORT || 'not set'}`);
    console.log(`   JWT_SECRET: ${process.env.JWT_SECRET ? 'set' : 'NOT SET'}`);
    
    console.log('🏗️  Creating NestJS application...');
    const app = await NestFactory.create(AppModule);

    console.log('🌐 Enabling CORS...');
    app.enableCors();

    console.log('📚 Setting up Swagger documentation...');
    const config = new DocumentBuilder()
      .setTitle('Users Service API')
      .setDescription('User management and authentication service')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);

    const port = process.env.PORT || 3001;
    console.log(`🎧 Binding to port ${port}...`);
    await app.listen(port);
    console.log(`✅ Users Service running on port ${port}`);
  } catch (error) {
    console.error('❌ BOOTSTRAP ERROR:', error);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}
bootstrap();
