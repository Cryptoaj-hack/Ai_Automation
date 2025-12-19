import { Controller, Get, Post, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OAuthTokensService } from './oauth-tokens.service';
import { AuthGuard } from '../auth/guards/auth.guard';

@ApiTags('oauth-tokens')
@Controller('oauth/tokens')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class OAuthTokensController {
  constructor(private readonly oauthTokensService: OAuthTokensService) {}

  @Post('store')
  @ApiOperation({ summary: 'Store OAuth token' })
  async storeToken(@Req() req: any, @Body() body: {
    provider: string;
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
    scope?: string;
    metadata?: any;
  }) {
    return this.oauthTokensService.storeToken(
      req.user.id,
      body.provider,
      body.accessToken,
      body.refreshToken,
      body.expiresIn,
      body.scope,
      body.metadata
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all user OAuth tokens' })
  async getAllTokens(@Req() req: any) {
    return this.oauthTokensService.getAllTokensForUser(req.user.id);
  }

  @Get(':provider')
  @ApiOperation({ summary: 'Get OAuth token for provider' })
  async getToken(@Req() req: any, @Param('provider') provider: string) {
    return this.oauthTokensService.getToken(req.user.id, provider);
  }

  @Post(':provider/refresh')
  @ApiOperation({ summary: 'Refresh OAuth token' })
  async refreshToken(@Req() req: any, @Param('provider') provider: string) {
    const refreshedToken = await this.oauthTokensService.refreshToken(req.user.id, provider);

    await this.oauthTokensService.storeToken(
      req.user.id,
      provider,
      refreshedToken.accessToken,
      refreshedToken.refreshToken,
      refreshedToken.expiresIn
    );

    return { message: 'Token refreshed successfully', expiresIn: refreshedToken.expiresIn };
  }

  @Get(':provider/expired')
  @ApiOperation({ summary: 'Check if token is expired' })
  async isTokenExpired(@Req() req: any, @Param('provider') provider: string) {
    const isExpired = await this.oauthTokensService.isTokenExpired(req.user.id, provider);
    return { provider, expired: isExpired };
  }

  @Delete(':provider')
  @ApiOperation({ summary: 'Delete OAuth token' })
  async deleteToken(@Req() req: any, @Param('provider') provider: string) {
    return this.oauthTokensService.deleteToken(req.user.id, provider);
  }
}
