import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdAccountsService } from './ad-accounts.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateAdAccountDto, UpdateAdAccountDto } from './dto';

@ApiTags('ad-accounts')
@Controller('ad-accounts')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
export class AdAccountsController {
  constructor(private readonly adAccountsService: AdAccountsService) {}

  @Post()
  @ApiOperation({ summary: 'Create new ad account connection' })
  async create(@Req() req: any, @Body() createAdAccountDto: CreateAdAccountDto) {
    return this.adAccountsService.create(req.user.id, createAdAccountDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all user ad accounts' })
  async findAll(@Req() req: any) {
    return this.adAccountsService.findByUser(req.user.id);
  }

  @Get('platform/:platform')
  @ApiOperation({ summary: 'Get ad accounts by platform' })
  async findByPlatform(@Req() req: any, @Param('platform') platform: string) {
    return this.adAccountsService.findByUserAndPlatform(req.user.id, platform);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get ad account by ID' })
  async findOne(@Param('id') id: string) {
    return this.adAccountsService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update ad account' })
  async update(@Param('id') id: string, @Body() updateAdAccountDto: UpdateAdAccountDto) {
    return this.adAccountsService.update(id, updateAdAccountDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete ad account' })
  async remove(@Param('id') id: string) {
    return this.adAccountsService.remove(id);
  }

  @Get('agency/:agencyId')
  @ApiOperation({ summary: 'Get ad accounts for an agency' })
  async findByAgency(@Param('agencyId') agencyId: string) {
    return this.adAccountsService.findByAgency(agencyId);
  }

  @Get('admin/all')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Get all ad accounts (Admin only)' })
  async findAllAdmin() {
    return this.adAccountsService.findAll();
  }
}
