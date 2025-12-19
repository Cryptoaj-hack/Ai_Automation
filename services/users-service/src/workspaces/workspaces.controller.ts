import { Controller, Post, Get, Put, Delete, Body, Param, Headers, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WorkspacesService } from './workspaces.service';

@ApiTags('workspaces')
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  private extractUserId(headers: any): string {
    const userId = headers['x-user-id'];
    if (!userId) {
      throw new BadRequestException('User ID required');
    }
    return userId;
  }

  @Post()
  @ApiOperation({ summary: 'Create new workspace' })
  async create(@Headers() headers: any, @Body() body: { agency_id: string; workspace_name: string }) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.createWorkspace(body.agency_id, body.workspace_name, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get user workspaces' })
  async list(@Headers() headers: any) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.getUserWorkspaces(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get workspace by ID' })
  async get(@Headers() headers: any, @Param('id') id: string) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.getWorkspace(id, userId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update workspace' })
  async update(@Headers() headers: any, @Param('id') id: string, @Body() updates: any) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.updateWorkspace(id, userId, updates);
  }

  @Put(':id/branding')
  @ApiOperation({ summary: 'Update workspace branding' })
  async updateBranding(@Headers() headers: any, @Param('id') id: string, @Body() branding: any) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.updateBranding(id, userId, branding);
  }

  @Put(':id/domain')
  @ApiOperation({ summary: 'Set custom domain' })
  async setDomain(@Headers() headers: any, @Param('id') id: string, @Body() body: { domain: string }) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.setCustomDomain(id, userId, body.domain);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get workspace members' })
  async getMembers(@Headers() headers: any, @Param('id') id: string) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.getMembers(id, userId);
  }

  @Post(':id/members')
  @ApiOperation({ summary: 'Invite member to workspace' })
  async inviteMember(
    @Headers() headers: any,
    @Param('id') id: string,
    @Body() body: { email: string; role: string }
  ) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.inviteMember(id, userId, body.email, body.role);
  }

  @Put(':id/members/:memberId')
  @ApiOperation({ summary: 'Update member role' })
  async updateMember(
    @Headers() headers: any,
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @Body() body: { role: string }
  ) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.updateMemberRole(id, userId, memberId, body.role);
  }

  @Delete(':id/members/:memberId')
  @ApiOperation({ summary: 'Remove member from workspace' })
  async removeMember(
    @Headers() headers: any,
    @Param('id') id: string,
    @Param('memberId') memberId: string
  ) {
    const userId = this.extractUserId(headers);
    return this.workspacesService.removeMember(id, userId, memberId);
  }
}
