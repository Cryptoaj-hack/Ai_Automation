import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AgenciesService } from './agencies.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CreateAgencyDto, UpdateAgencyDto, AddMemberDto } from './dto';

@ApiTags('agencies')
@Controller('agencies')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class AgenciesController {
  constructor(private readonly agenciesService: AgenciesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new agency' })
  async create(@Req() req: any, @Body() createAgencyDto: CreateAgencyDto) {
    return this.agenciesService.create(req.user.id, createAgencyDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all user agencies' })
  async findAll(@Req() req: any) {
    return this.agenciesService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get agency by ID' })
  async findOne(@Param('id') id: string) {
    return this.agenciesService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update agency' })
  async update(@Param('id') id: string, @Body() updateAgencyDto: UpdateAgencyDto) {
    return this.agenciesService.update(id, updateAgencyDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete agency' })
  async remove(@Param('id') id: string) {
    return this.agenciesService.remove(id);
  }

  @Post(':id/members')
  @ApiOperation({ summary: 'Add member to agency' })
  async addMember(@Param('id') id: string, @Body() addMemberDto: AddMemberDto) {
    return this.agenciesService.addMember(id, addMemberDto);
  }

  @Delete(':id/members/:userId')
  @ApiOperation({ summary: 'Remove member from agency' })
  async removeMember(@Param('id') id: string, @Param('userId') userId: string) {
    return this.agenciesService.removeMember(id, userId);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get agency members' })
  async getMembers(@Param('id') id: string) {
    return this.agenciesService.getMembers(id);
  }
}
