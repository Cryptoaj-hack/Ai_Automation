import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { CreateAgencyDto, UpdateAgencyDto, AddMemberDto } from './dto';

@Injectable()
export class AgenciesService {
  async create(userId: string, createAgencyDto: CreateAgencyDto) {
    const { data, error } = await supabase
      .from('agencies')
      .insert({
        ...createAgencyDto,
        owner_id: userId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findAll(userId: string) {
    const { data, error } = await supabase
      .from('agencies')
      .select(`
        *,
        agency_members!inner(user_id)
      `)
      .or(`owner_id.eq.${userId},agency_members.user_id.eq.${userId}`);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findOne(id: string) {
    const { data, error } = await supabase
      .from('agencies')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException('Agency not found');
    }

    return data;
  }

  async update(id: string, updateAgencyDto: UpdateAgencyDto) {
    const { data, error } = await supabase
      .from('agencies')
      .update(updateAgencyDto)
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
      .from('agencies')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Agency deleted successfully' };
  }

  async addMember(agencyId: string, addMemberDto: AddMemberDto) {
    const { data, error } = await supabase
      .from('agency_members')
      .insert({
        agency_id: agencyId,
        user_id: addMemberDto.userId,
        role: addMemberDto.role || 'MEMBER',
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async removeMember(agencyId: string, userId: string) {
    const { error } = await supabase
      .from('agency_members')
      .delete()
      .eq('agency_id', agencyId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Member removed successfully' };
  }

  async getMembers(agencyId: string) {
    const { data, error } = await supabase
      .from('agency_members')
      .select(`
        *,
        users(id, email, name, role)
      `)
      .eq('agency_id', agencyId);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }
}
