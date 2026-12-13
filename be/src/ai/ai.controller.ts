
import {
    Body,
    Controller,
    Post,
    UseGuards,
} from '@nestjs/common';

import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

import { AiService } from './ai.service';
import type { TaskDraft } from './ai.service';
import { ParseTaskDto } from './dto/parse-task.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard, ThrottlerGuard)
export class AiController {
    constructor(
        private readonly aiService: AiService,
    ) { }

    @Post('parse-task')
    @Throttle({
        default: {
            limit: 10,
            ttl: 60000,
        },
    })
    parseTask(@Body() dto: ParseTaskDto): Promise<TaskDraft> {
        return this.aiService.parseTask(dto.prompt);
    }
}
