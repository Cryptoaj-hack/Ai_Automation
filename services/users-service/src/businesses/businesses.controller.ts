import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BusinessesService } from './businesses.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CreateBusinessDto, UpdateBusinessDto } from './dto';

@ApiTags('businesses')
@Controller('businesses')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class BusinessesController {
  constructor(private readonly businessesService: BusinessesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new business' })
  async create(@Body() createBusinessDto: CreateBusinessDto) {
    return this.businessesService.create(createBusinessDto);
  }

  @Get('agency/:agencyId')
  @ApiOperation({ summary: 'Get all businesses for an agency' })
  async findByAgency(@Param('agencyId') agencyId: string) {
    return this.businessesService.findByAgency(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get business by ID' })
  async findOne(@Param('id') id: string) {
    return this.businessesService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update business' })
  async update(@Param('id') id: string, @Body() updateBusinessDto: UpdateBusinessDto) {
    return this.businessesService.update(id, updateBusinessDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete business' })
  async remove(@Param('id') id: string) {
    return this.businessesService.remove(id);
  }
}
