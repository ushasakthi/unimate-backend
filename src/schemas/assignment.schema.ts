import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { FileInfo, FileInfoSchema } from './file-info.schema';
import { AssignmentStatus, Priority } from '../config/enums/assignments.enums';

export type AssignmentDocument = HydratedDocument<Assignment>;

@Schema({ timestamps: true })
export class Assignment {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true, default: '' })
  moduleName: string;

  @Prop({ trim: true, default: '' })
  description: string;

  @Prop({ type: Date, required: true })
  startDate: Date;

  @Prop({ type: Date, required: true })
  deadline: Date;

  @Prop({ type: Date, default: null })
  targetFinishDate: Date | null;

  @Prop({ type: String, enum: AssignmentStatus, default: AssignmentStatus.NOT_STARTED })
  status: AssignmentStatus;

  @Prop({ type: String, enum: Priority, default: Priority.MEDIUM })
  priority: Priority;

  @Prop({ type: FileInfoSchema, default: null })
  briefDocument: FileInfo | null;
}

export const AssignmentSchema = SchemaFactory.createForClass(Assignment);
// Fast "my assignments sorted by deadline" queries
AssignmentSchema.index({ userId: 1, deadline: 1 });