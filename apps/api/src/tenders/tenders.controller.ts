import { Controller, Get, Param, Post, Delete } from '@nestjs/common';
import { TendersService } from './tenders.service.js';

@Controller('tenders')
export class TendersController {
    constructor(private readonly tendersService: TendersService) { }

    @Get('stats')
    getStats() {
        return this.tendersService.getStats();
    }

    @Get()
    findAll() {
        return this.tendersService.findAll();
    }

    @Delete('reset')
    resetData() {
        return this.tendersService.resetData();
    }
    
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.tendersService.findOne(id);
    }

    @Post('sync')
    sync() {
        return this.tendersService.syncFromProzorro();
    }
}