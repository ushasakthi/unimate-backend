import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Assignment, AssignmentSchema } from '../../schemas/assignment.schema';
import { Task, TaskSchema } from '../../schemas/task.schema';
import { Reference, ReferenceSchema } from '../../schemas/reference.schema';
import { Attachment, AttachmentSchema } from '../../schemas/attachment.schema';
import { AssignmentsController } from './assignments.controller';
import { AssignmentsService } from './assignments.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Assignment.name, schema: AssignmentSchema },
      { name: Task.name, schema: TaskSchema },
      { name: Reference.name, schema: ReferenceSchema },
      { name: Attachment.name, schema: AttachmentSchema },
    ]),
  ],
  controllers: [AssignmentsController],
  providers: [AssignmentsService],
})
export class AssignmentsModule {}