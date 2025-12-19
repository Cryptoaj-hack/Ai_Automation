import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

@Injectable()
export class WalletService {
  async getOrCreateWallet(userId: string) {
    const { data: wallet, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (wallet) {
      return wallet;
    }

    const { data: newWallet, error: createError } = await supabase
      .from('wallets')
      .insert({
        user_id: userId,
        balance: 0,
        frozen_balance: 0,
        currency: 'USD'
      })
      .select()
      .single();

    if (createError) {
      throw new BadRequestException('Failed to create wallet');
    }

    return newWallet;
  }

  async getBalance(userId: string) {
    const wallet = await this.getOrCreateWallet(userId);
    return {
      balance: wallet.balance,
      frozen_balance: wallet.frozen_balance,
      available_balance: parseFloat(wallet.balance) - parseFloat(wallet.frozen_balance),
      currency: wallet.currency
    };
  }

  async credit(userId: string, amount: number, source: string, transactionId: string, metadata: any = {}) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const wallet = await this.getOrCreateWallet(userId);

    const { data: updatedWallet, error } = await supabase
      .from('wallets')
      .update({
        balance: parseFloat(wallet.balance) + amount
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to credit wallet');
    }

    await this.logTransaction(
      userId,
      amount,
      'credit',
      source,
      transactionId,
      updatedWallet.balance,
      metadata
    );

    return {
      success: true,
      new_balance: updatedWallet.balance,
      transaction_id: transactionId
    };
  }

  async debit(userId: string, amount: number, reason: string, metadata: any = {}) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const wallet = await this.getOrCreateWallet(userId);
    const availableBalance = parseFloat(wallet.balance) - parseFloat(wallet.frozen_balance);

    if (availableBalance < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    const { data: updatedWallet, error } = await supabase
      .from('wallets')
      .update({
        balance: parseFloat(wallet.balance) - amount
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to debit wallet');
    }

    const transactionId = `debit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await this.logTransaction(
      userId,
      -amount,
      'debit',
      reason,
      transactionId,
      updatedWallet.balance,
      metadata
    );

    return {
      success: true,
      new_balance: updatedWallet.balance,
      transaction_id: transactionId
    };
  }

  async freezeBalance(userId: string, amount: number) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const wallet = await this.getOrCreateWallet(userId);
    const availableBalance = parseFloat(wallet.balance) - parseFloat(wallet.frozen_balance);

    if (availableBalance < amount) {
      throw new BadRequestException('Insufficient balance to freeze');
    }

    const { data: updatedWallet, error } = await supabase
      .from('wallets')
      .update({
        frozen_balance: parseFloat(wallet.frozen_balance) + amount
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to freeze balance');
    }

    return {
      success: true,
      frozen_balance: updatedWallet.frozen_balance
    };
  }

  async unfreezeBalance(userId: string, amount: number) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const wallet = await this.getOrCreateWallet(userId);

    if (parseFloat(wallet.frozen_balance) < amount) {
      throw new BadRequestException('Insufficient frozen balance');
    }

    const { data: updatedWallet, error } = await supabase
      .from('wallets')
      .update({
        frozen_balance: parseFloat(wallet.frozen_balance) - amount
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to unfreeze balance');
    }

    return {
      success: true,
      frozen_balance: updatedWallet.frozen_balance
    };
  }

  async getTransactions(userId: string, limit: number = 50) {
    const { data: transactions, error } = await supabase
      .from('wallet_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new BadRequestException('Failed to fetch transactions');
    }

    return transactions;
  }

  private async logTransaction(
    userId: string,
    amount: number,
    type: string,
    description: string,
    transactionId: string,
    balanceAfter: number,
    metadata: any = {}
  ) {
    await supabase
      .from('wallet_transactions')
      .insert({
        user_id: userId,
        amount,
        transaction_type: type,
        description,
        balance_after: balanceAfter,
        metadata: {
          ...metadata,
          transaction_id: transactionId
        }
      });
  }
}
