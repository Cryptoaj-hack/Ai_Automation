import { Controller, All, Req, Res, Param } from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from './proxy.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('proxy')
@Controller('api/:service')
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @All('*')
  @ApiOperation({ summary: 'Proxy requests to microservices' })
  async proxyRequest(
    @Param('service') service: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const path = req.url.replace(`/api/${service}`, '');
    const method = req.method;
    const body = req.body;
    const headers = req.headers;

    try {
      const result = await this.proxyService.proxyRequest(
        service,
        path,
        method,
        body,
        headers,
      );
      
      res.json(result);
    } catch (error: any) {
      res.status(error.status || 500).json({
        message: error.message,
        statusCode: error.status || 500,
      });
    }
  }
}
