import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProxyService {
  private readonly serviceUrls = {
    users: process.env.USERS_SERVICE_URL || 'http://localhost:3001',
    campaigns: process.env.CAMPAIGNS_SERVICE_URL || 'http://localhost:3002',
    billing: process.env.BILLING_SERVICE_URL || 'http://localhost:3003',
    'ads-meta': process.env.ADS_META_SERVICE_URL || 'http://localhost:3004',
    'ads-google': process.env.ADS_GOOGLE_SERVICE_URL || 'http://localhost:3005',
    'ads-bing': process.env.ADS_BING_SERVICE_URL || 'http://localhost:3006',
    reporting: process.env.REPORTING_SERVICE_URL || 'http://localhost:3007',
    'ai-orchestrator': process.env.AI_ORCHESTRATOR_URL || 'http://localhost:8000',
    'audience-insights': process.env.AUDIENCE_INSIGHTS_SERVICE_URL || 'http://localhost:3009',
    'ml-campaign': process.env.ML_CAMPAIGN_GENERATOR_URL || 'http://localhost:3010',
  };

  constructor(private readonly httpService: HttpService) {}

  async proxyRequest(
    service: string,
    path: string,
    method: string,
    body?: any,
    headers?: any,
  ) {
    const serviceUrl = this.serviceUrls[service];
    
    if (!serviceUrl) {
      throw new HttpException(
        `Service '${service}' not found`,
        HttpStatus.NOT_FOUND,
      );
    }

    const url = `${serviceUrl}${path}`;
    
    try {
      const response = await firstValueFrom(
        this.httpService.request({
          url,
          method,
          data: body,
          headers,
        }),
      );
      
      return response.data;
    } catch (error: any) {
      console.error(`Proxy error for ${service}:`, error.message);
      
      if (error.response) {
        throw new HttpException(
          error.response.data,
          error.response.status,
        );
      }
      
      throw new HttpException(
        `Service '${service}' is unavailable`,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
