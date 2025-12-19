import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { CreateAdAccountDto, UpdateAdAccountDto } from './dto';

@Injectable()
export class AdAccountsService {
  async create(userId: string, createAdAccountDto: CreateAdAccountDto) {
    const { data: existing } = await supabase
      .from('ad_accounts')
      .select('id')
      .eq('user_id', userId)
      .eq('platform', createAdAccountDto.platform)
      .eq('account_id', createAdAccountDto.account_id)
      .maybeSingle();

    if (existing) {
      throw new ConflictException('Ad account already connected');
    }

    const { data, error } = await supabase
      .from('ad_accounts')
      .insert({
        user_id: userId,
        ...createAdAccountDto,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findByUser(userId: string) {
    const { data, error } = await supabase
      .from('ad_accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findByUserAndPlatform(userId: string, platform: string) {
    const { data, error } = await supabase
      .from('ad_accounts')
      .select('*')
      .eq('user_id', userId)
      .eq('platform', platform.toUpperCase())
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findOne(id: string) {
    const { data, error } = await supabase
      .from('ad_accounts')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException('Ad account not found');
    }

    return data;
  }

  async update(id: string, updateAdAccountDto: UpdateAdAccountDto) {
    const { data, error } = await supabase
      .from('ad_accounts')
      .update(updateAdAccountDto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new NotFoundException('Ad account not found');
    }

    return data;
  }

  async remove(id: string) {
    const { error } = await supabase
      .from('ad_accounts')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Ad account deleted successfully' };
  }

  async findByAgency(agencyId: string) {
    const { data, error } = await supabase
      .from('ad_accounts')
      .select('*')
      .eq('agency_id', agencyId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findAll() {
    const { data, error } = await supabase
      .from('ad_accounts')
      .select(`
        *,
        users(id, email, name),
        agencies(id, name)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }
}
