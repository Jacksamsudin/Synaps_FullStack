
import {
    Body,
    Controller,
    Post,
    UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

import { AiService } from './ai.service.js';
import type { TaskDraft } from './ai.service.js';
import { ParseTaskDto } from './dto/parse-task.dto.js';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
    constructor(
        private readonly aiService: AiService,
    ) { }

    @Post('parse-task')
    parseTask(@Body() dto: ParseTaskDto): Promise<TaskDraft> {
        return this.aiService.parseTask(dto.prompt);
    }
}
