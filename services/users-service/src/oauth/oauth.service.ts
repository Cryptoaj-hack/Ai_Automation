import { Injectable, NotFoundException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { UpdateProviderDto } from './dto/update-provider.dto';

@Injectable()
export class OAuthService {
  async getProviders() {
    const { data, error } = await supabase
      .from('oauth_providers')
      .select('id, provider, redirect_uri, enabled')
      .order('provider');

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async updateProvider(provider: string, updateProviderDto: UpdateProviderDto) {
    const { data, error } = await supabase
      .from('oauth_providers')
      .update(updateProviderDto)
      .eq('provider', provider)
      .select('id, provider, redirect_uri, enabled')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new NotFoundException('OAuth provider not found');
    }

    return data;
  }

  async toggleProvider(provider: string, enabled: boolean) {
    const { data, error } = await supabase
      .from('oauth_providers')
      .update({ enabled })
      .eq('provider', provider)
      .select('id, provider, enabled')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new NotFoundException('OAuth provider not found');
    }

    return data;
  }
}
