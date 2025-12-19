import { Controller, Post, Get, Body, Headers, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WalletService } from './wallet.service';

@ApiTags('wallet')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  private extractUserId(headers: any): string {
    const userId = headers['x-user-id'];
    if (!userId) {
      throw new BadRequestException('User ID required');
    }
    return userId;
  }

  @Get('balance')
  @ApiOperation({ summary: 'Get wallet balance' })
  async getBalance(@Headers() headers: any) {
    const userId = this.extractUserId(headers);
    return this.walletService.getBalance(userId);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get wallet transactions' })
  async getTransactions(@Headers() headers: any) {
    const userId = this.extractUserId(headers);
    return this.walletService.getTransactions(userId);
  }

  @Post('credit')
  @ApiOperation({ summary: 'Credit wallet (internal use)' })
  async credit(
    @Headers() headers: any,
    @Body() body: { amount: number; source: string; transaction_id: string; metadata?: any }
  ) {
    const userId = this.extractUserId(headers);
    return this.walletService.credit(
      userId,
      body.amount,
      body.source,
      body.transaction_id,
      body.metadata
    );
  }

  @Post('debit')
  @ApiOperation({ summary: 'Debit wallet (internal use)' })
  async debit(
    @Headers() headers: any,
    @Body() body: { amount: number; reason: string; metadata?: any }
  ) {
    const userId = this.extractUserId(headers);
    return this.walletService.debit(userId, body.amount, body.reason, body.metadata);
  }

  @Post('freeze')
  @ApiOperation({ summary: 'Freeze balance' })
  async freeze(@Headers() headers: any, @Body() body: { amount: number }) {
    const userId = this.extractUserId(headers);
    return this.walletService.freezeBalance(userId, body.amount);
  }

  @Post('unfreeze')
  @ApiOperation({ summary: 'Unfreeze balance' })
  async unfreeze(@Headers() headers: any, @Body() body: { amount: number }) {
    const userId = this.extractUserId(headers);
    return this.walletService.unfreezeBalance(userId, body.amount);
  }
}
