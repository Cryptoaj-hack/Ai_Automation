import { Injectable, NotFoundException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  async findAll() {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, name, role, email_verified, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findOne(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, name, role, email_verified, created_at')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException('User not found');
    }

    return data;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const { data, error } = await supabase
      .from('users')
      .update(updateUserDto)
      .eq('id', id)
      .select('id, email, name, role, email_verified')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }
}
