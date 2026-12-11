import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ReferencesService } from './references.service';
import { CreateReferenceDto } from './dto/create-reference.dto';
import { UpdateReferenceDto } from './dto/update-reference.dto';
import { CurrentUser } from '../../config/decorators';
import type { AuthUser } from '../../config/decorators';
import { ParseObjectIdPipe } from '../../config/pipes/parse-object-id.pipe';

@Controller()
export class ReferencesController {
  constructor(private readonly referencesService: ReferencesService) {}

  @Get('assignments/:assignmentId/references')
  findAll(
    @CurrentUser() user: AuthUser,
    @Param('assignmentId', ParseObjectIdPipe) assignmentId: string,
  ) {
    return this.referencesService.findAll(user.userId, assignmentId);
  }

  @Post('assignments/:assignmentId/references')
  create(
    @CurrentUser() user: AuthUser,
    @Param('assignmentId', ParseObjectIdPipe) assignmentId: string,
    @Body() dto: CreateReferenceDto,
  ) {
    return this.referencesService.create(user.userId, assignmentId, dto);
  }

  @Put('references/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateReferenceDto,
  ) {
    return this.referencesService.update(user.userId, id, dto);
  }

  @Delete('references/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.referencesService.remove(user.userId, id);
  }
}