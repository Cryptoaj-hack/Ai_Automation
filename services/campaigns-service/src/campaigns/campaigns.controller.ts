import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CampaignsService } from './campaigns.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CreateCampaignDto, UpdateCampaignDto } from './dto';

@ApiTags('campaigns')
@Controller('campaigns')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @ApiOperation({ summary: 'Create new campaign' })
  async create(@Req() req: any, @Body() createCampaignDto: CreateCampaignDto) {
    return this.campaignsService.create(req.user.id, createCampaignDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all user campaigns' })
  @ApiQuery({ name: 'platform', required: false })
  @ApiQuery({ name: 'status', required: false })
  async findAll(
    @Req() req: any,
    @Query('platform') platform?: string,
    @Query('status') status?: string
  ) {
    return this.campaignsService.findByUser(req.user.id, { platform, status });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign by ID' })
  async findOne(@Param('id') id: string) {
    return this.campaignsService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update campaign' })
  async update(@Param('id') id: string, @Body() updateCampaignDto: UpdateCampaignDto) {
    return this.campaignsService.update(id, updateCampaignDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete campaign' })
  async remove(@Param('id') id: string) {
    return this.campaignsService.remove(id);
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish campaign to ad platform' })
  async publish(@Param('id') id: string) {
    return this.campaignsService.publish(id);
  }

  @Post(':id/pause')
  @ApiOperation({ summary: 'Pause campaign' })
  async pause(@Param('id') id: string) {
    return this.campaignsService.pause(id);
  }

  @Get('business/:businessId')
  @ApiOperation({ summary: 'Get campaigns for a business' })
  async findByBusiness(@Param('businessId') businessId: string) {
    return this.campaignsService.findByBusiness(businessId);
  }
}
