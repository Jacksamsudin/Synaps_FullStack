import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { TasksController } from './tasks.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
  imports: [AuthModule],
})
export class TasksModule {}
