import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GeneratorModule } from './generator/generator.module';
import { CulturalModule } from './cultural/cultural.module';
import { QualityModule } from './quality/quality.module';

@Module({
  imports: [GeneratorModule, CulturalModule, QualityModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
