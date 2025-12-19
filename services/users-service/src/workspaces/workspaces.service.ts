import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

@Injectable()
export class WorkspacesService {
  async createWorkspace(agencyId: string, workspaceName: string, userId: string) {
    const { data: agency, error: agencyError } = await supabase
      .from('agencies')
      .select('*')
      .eq('id', agencyId)
      .eq('owner_id', userId)
      .maybeSingle();

    if (!agency) {
      throw new ForbiddenException('You must be the agency owner to create workspaces');
    }

    const { data: workspace, error } = await supabase
      .from('workspaces')
      .insert({
        agency_id: agencyId,
        workspace_name: workspaceName,
        branding: {
          logo: null,
          primary_color: '#3B82F6',
          secondary_color: '#1E40AF',
          favicon: null
        },
        settings: {
          smtp_configured: false,
          support_email: null,
          support_phone: null
        }
      })
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to create workspace');
    }

    await supabase
      .from('workspace_members')
      .insert({
        workspace_id: workspace.id,
        user_id: userId,
        role: 'OWNER',
        joined_at: new Date().toISOString(),
        permissions: {
          manage_workspace: true,
          manage_members: true,
          manage_campaigns: true,
          view_reports: true,
          manage_billing: true,
          access_ai: true,
          upload_creatives: true
        }
      });

    return workspace;
  }

  async getWorkspace(workspaceId: string, userId: string) {
    const { data: membership } = await supabase
      .from('workspace_members')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!membership) {
      throw new ForbiddenException('Access denied to this workspace');
    }

    const { data: workspace, error } = await supabase
      .from('workspaces')
      .select('*, agencies(*)')
      .eq('id', workspaceId)
      .single();

    if (error || !workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return {
      ...workspace,
      user_role: membership.role,
      user_permissions: membership.permissions
    };
  }

  async getUserWorkspaces(userId: string) {
    const { data: memberships, error } = await supabase
      .from('workspace_members')
      .select('*, workspaces(*, agencies(*))')
      .eq('user_id', userId)
      .order('joined_at', { ascending: false });

    if (error) {
      throw new BadRequestException('Failed to fetch workspaces');
    }

    return memberships.map(m => ({
      ...m.workspaces,
      user_role: m.role,
      user_permissions: m.permissions
    }));
  }

  async updateWorkspace(workspaceId: string, userId: string, updates: any) {
    const membership = await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN']);

    const { data: workspace, error } = await supabase
      .from('workspaces')
      .update(updates)
      .eq('id', workspaceId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to update workspace');
    }

    return workspace;
  }

  async updateBranding(workspaceId: string, userId: string, branding: any) {
    await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN']);

    const { data: workspace, error } = await supabase
      .from('workspaces')
      .update({ branding })
      .eq('id', workspaceId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to update branding');
    }

    return workspace;
  }

  async setCustomDomain(workspaceId: string, userId: string, domain: string) {
    await this.checkPermission(workspaceId, userId, ['OWNER']);

    const { data: existing } = await supabase
      .from('workspaces')
      .select('id')
      .eq('custom_domain', domain)
      .maybeSingle();

    if (existing) {
      throw new BadRequestException('Domain already in use');
    }

    const { data: workspace, error } = await supabase
      .from('workspaces')
      .update({ custom_domain: domain })
      .eq('id', workspaceId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to set custom domain');
    }

    return workspace;
  }

  async inviteMember(workspaceId: string, inviterId: string, email: string, role: string) {
    await this.checkPermission(workspaceId, inviterId, ['OWNER', 'ADMIN']);

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const permissions = this.getDefaultPermissions(role);

    const { data: member, error } = await supabase
      .from('workspace_members')
      .insert({
        workspace_id: workspaceId,
        user_id: user.id,
        role,
        permissions
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new BadRequestException('User is already a member');
      }
      throw new BadRequestException('Failed to invite member');
    }

    return member;
  }

  async updateMemberRole(workspaceId: string, adminId: string, memberId: string, role: string) {
    await this.checkPermission(workspaceId, adminId, ['OWNER', 'ADMIN']);

    const permissions = this.getDefaultPermissions(role);

    const { data: member, error } = await supabase
      .from('workspace_members')
      .update({ role, permissions })
      .eq('workspace_id', workspaceId)
      .eq('user_id', memberId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to update member role');
    }

    return member;
  }

  async removeMember(workspaceId: string, adminId: string, memberId: string) {
    await this.checkPermission(workspaceId, adminId, ['OWNER', 'ADMIN']);

    const { data: member } = await supabase
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', workspaceId)
      .eq('user_id', memberId)
      .single();

    if (member?.role === 'OWNER') {
      throw new BadRequestException('Cannot remove workspace owner');
    }

    const { error } = await supabase
      .from('workspace_members')
      .delete()
      .eq('workspace_id', workspaceId)
      .eq('user_id', memberId);

    if (error) {
      throw new BadRequestException('Failed to remove member');
    }

    return { success: true };
  }

  async getMembers(workspaceId: string, userId: string) {
    await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN', 'MANAGER', 'ANALYST', 'CLIENT']);

    const { data: members, error } = await supabase
      .from('workspace_members')
      .select('*, users(id, email, full_name)')
      .eq('workspace_id', workspaceId)
      .order('joined_at', { ascending: false });

    if (error) {
      throw new BadRequestException('Failed to fetch members');
    }

    return members;
  }

  private async checkPermission(workspaceId: string, userId: string, allowedRoles: string[]) {
    const { data: membership } = await supabase
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!membership || !allowedRoles.includes(membership.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return membership;
  }

  private getDefaultPermissions(role: string) {
    const permissionSets = {
      OWNER: {
        manage_workspace: true,
        manage_members: true,
        manage_campaigns: true,
        view_reports: true,
        manage_billing: true,
        access_ai: true,
        upload_creatives: true
      },
      ADMIN: {
        manage_workspace: false,
        manage_members: true,
        manage_campaigns: true,
        view_reports: true,
        manage_billing: true,
        access_ai: true,
        upload_creatives: true
      },
      MANAGER: {
        manage_workspace: false,
        manage_members: false,
        manage_campaigns: true,
        view_reports: true,
        manage_billing: false,
        access_ai: true,
        upload_creatives: true
      },
      ANALYST: {
        manage_workspace: false,
        manage_members: false,
        manage_campaigns: false,
        view_reports: true,
        manage_billing: false,
        access_ai: true,
        upload_creatives: false
      },
      CLIENT: {
        manage_workspace: false,
        manage_members: false,
        manage_campaigns: false,
        view_reports: true,
        manage_billing: false,
        access_ai: false,
        upload_creatives: false
      }
    };

    return permissionSets[role] || permissionSets.CLIENT;
  }
}
