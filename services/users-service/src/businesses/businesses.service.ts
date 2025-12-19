import { Injectable, NotFoundException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { CreateBusinessDto, UpdateBusinessDto } from './dto';

@Injectable()
export class BusinessesService {
  async create(createBusinessDto: CreateBusinessDto) {
    const { data, error } = await supabase
      .from('businesses')
      .insert(createBusinessDto)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findByAgency(agencyId: string) {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('agency_id', agencyId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findOne(id: string) {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException('Business not found');
    }

    return data;
  }

  async update(id: string, updateBusinessDto: UpdateBusinessDto) {
    const { data, error } = await supabase
      .from('businesses')
      .update(updateBusinessDto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async remove(id: string) {
    const { error } = await supabase
      .from('businesses')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Business deleted successfully' };
  }
}
