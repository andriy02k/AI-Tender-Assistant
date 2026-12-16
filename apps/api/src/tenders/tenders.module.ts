import { Module } from '@nestjs/common';
import { TendersController } from './tenders.controller.js';
import { TendersService } from './tenders.service.js';
import { AiService } from './ai.service.js';
import { CompanyProfileService } from './company-profile.service.js';

@Module({
    controllers: [TendersController],
    providers: [
        TendersService,
        CompanyProfileService,
        AiService,
    ],
})
export class TendersModule { }