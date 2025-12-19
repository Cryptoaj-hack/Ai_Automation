import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OAuthService } from './oauth.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UpdateProviderDto } from './dto/update-provider.dto';

@ApiTags('oauth')
@Controller('oauth')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
export class OAuthController {
  constructor(private readonly oauthService: OAuthService) {}

  @Get('providers')
  @ApiOperation({ summary: 'Get all OAuth providers' })
  async getProviders() {
    return this.oauthService.getProviders();
  }

  @Put('providers/:provider')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update OAuth provider config (Admin only)' })
  async updateProvider(
    @Param('provider') provider: string,
    @Body() updateProviderDto: UpdateProviderDto
  ) {
    return this.oauthService.updateProvider(provider, updateProviderDto);
  }

  @Put('providers/:provider/toggle')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Enable/disable OAuth provider (Admin only)' })
  async toggleProvider(@Param('provider') provider: string, @Body() body: { enabled: boolean }) {
    return this.oauthService.toggleProvider(provider, body.enabled);
  }
}
