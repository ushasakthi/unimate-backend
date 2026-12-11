import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CurrentUser } from '../../config/decorators';
import type { AuthUser } from '../../config/decorators';
import { ParseObjectIdPipe } from '../../config/pipes/parse-object-id.pipe';

@Controller()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('assignments/:assignmentId/tasks')
  findAll(
    @CurrentUser() user: AuthUser,
    @Param('assignmentId', ParseObjectIdPipe) assignmentId: string,
  ) {
    return this.tasksService.findAll(user.userId, assignmentId);
  }

  @Post('assignments/:assignmentId/tasks')
  create(
    @CurrentUser() user: AuthUser,
    @Param('assignmentId', ParseObjectIdPipe) assignmentId: string,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.create(user.userId, assignmentId, dto);
  }

  @Put('tasks/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(user.userId, id, dto);
  }

  @Delete('tasks/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.tasksService.remove(user.userId, id);
  }
}