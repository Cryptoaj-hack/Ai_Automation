import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      service: 'ml-campaign-generator',
      version: '2.0.0',
      languages_supported: 50,
      timestamp: new Date().toISOString(),
    };
  }
}
