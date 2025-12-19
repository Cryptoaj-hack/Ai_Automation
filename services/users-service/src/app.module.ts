import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AgenciesModule } from './agencies/agencies.module';
import { BusinessesModule } from './businesses/businesses.module';
import { OAuthModule } from './oauth/oauth.module';
import { AdAccountsModule } from './ad-accounts/ad-accounts.module';

@Module({
  imports: [AuthModule, UsersModule, AgenciesModule, BusinessesModule, OAuthModule, AdAccountsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
