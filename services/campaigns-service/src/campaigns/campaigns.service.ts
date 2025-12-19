import { Injectable, NotFoundException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { CreateCampaignDto, UpdateCampaignDto } from './dto';

@Injectable()
export class CampaignsService {
  async create(userId: string, createCampaignDto: CreateCampaignDto) {
    const { data, error } = await supabase
      .from('campaigns')
      .insert({
        user_id: userId,
        ...createCampaignDto,
        status: 'draft'
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findByUser(userId: string, filters?: { platform?: string; status?: string }) {
    let query = supabase
      .from('campaigns')
      .select(`
        *,
        ad_accounts(id, platform, account_name),
        businesses(id, name)
      `)
      .eq('user_id', userId);

    if (filters?.platform) {
      query = query.eq('platform', filters.platform.toUpperCase());
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findOne(id: string) {
    const { data, error } = await supabase
      .from('campaigns')
      .select(`
        *,
        ad_accounts(id, platform, account_name, account_id),
        businesses(id, name),
        platform_campaign_maps(*)
      `)
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException('Campaign not found');
    }

    return data;
  }

  async update(id: string, updateCampaignDto: UpdateCampaignDto) {
    const { data, error } = await supabase
      .from('campaigns')
      .update(updateCampaignDto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new NotFoundException('Campaign not found');
    }

    return data;
  }

  async remove(id: string) {
    const { error } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Campaign deleted successfully' };
  }

  async publish(id: string) {
    const campaign = await this.findOne(id);

    const { data, error } = await supabase
      .from('campaigns')
      .update({ status: 'pending' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      message: 'Campaign submitted for publishing',
      campaign: data
    };
  }

  async pause(id: string) {
    const { data, error } = await supabase
      .from('campaigns')
      .update({ status: 'paused' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findByBusiness(businessId: string) {
    const { data, error } = await supabase
      .from('campaigns')
      .select(`
        *,
        ad_accounts(id, platform, account_name)
      `)
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findAll() {
    const { data, error } = await supabase
      .from('campaigns')
      .select(`
        *,
        users(id, email, name),
        ad_accounts(id, platform, account_name),
        businesses(id, name)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }
}
