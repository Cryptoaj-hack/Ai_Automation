import { Controller, Get, Query, Param, Req, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OAuthFlowService } from './oauth-flow.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { Response } from 'express';

@ApiTags('oauth-flow')
@Controller('oauth')
export class OAuthFlowController {
  constructor(private readonly oauthFlowService: OAuthFlowService) {}

  @Get(':provider/authorize')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initialize OAuth flow for provider' })
  async authorize(
    @Param('provider') provider: string,
    @Req() req: any,
    @Res() res: Response
  ) {
    const authUrl = this.oauthFlowService.generateAuthUrl(provider, req.user.id);
    return res.redirect(authUrl);
  }

  @Get(':provider/callback')
  @ApiOperation({ summary: 'OAuth callback endpoint' })
  async callback(
    @Param('provider') provider: string,
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response
  ) {
    try {
      const result = await this.oauthFlowService.handleCallback(provider, code, state);

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/dashboard/ad-accounts?oauth=success&provider=${provider}`);
    } catch (error) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/dashboard/ad-accounts?oauth=error&message=${encodeURIComponent(error.message)}`);
    }
  }

  @Get(':provider/refresh')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Manually refresh OAuth token' })
  async refresh(@Param('provider') provider: string, @Req() req: any) {
    return this.oauthFlowService.refreshToken(req.user.id, provider);
  }

  @Get('refresh-all')
  @ApiOperation({ summary: 'Refresh all expired tokens (cron job)' })
  async refreshAll() {
    return this.oauthFlowService.refreshAllExpiredTokens();
  }
}
