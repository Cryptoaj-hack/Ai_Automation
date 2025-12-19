import { Module } from '@nestjs/common';
import { OAuthController } from './oauth.controller';
import { OAuthService } from './oauth.service';
import { OAuthTokensController } from './oauth-tokens.controller';
import { OAuthTokensService } from './oauth-tokens.service';
import { OAuthFlowController } from './oauth-flow.controller';
import { OAuthFlowService } from './oauth-flow.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [OAuthController, OAuthTokensController, OAuthFlowController],
  providers: [OAuthService, OAuthTokensService, OAuthFlowService],
  exports: [OAuthService, OAuthTokensService, OAuthFlowService],
})
export class OAuthModule {}
