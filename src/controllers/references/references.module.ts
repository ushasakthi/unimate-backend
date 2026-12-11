import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Reference, ReferenceSchema } from '../../schemas/reference.schema';
import { Assignment, AssignmentSchema } from '../../schemas/assignment.schema';
import { ReferencesController } from './references.controller';
import { ReferencesService } from './references.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Reference.name, schema: ReferenceSchema },
      { name: Assignment.name, schema: AssignmentSchema },
    ]),
  ],
  controllers: [ReferencesController],
  providers: [ReferencesService],
})
export class ReferencesModule {}