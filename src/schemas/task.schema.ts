import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TaskDocument = HydratedDocument<Task>;

@Schema({ timestamps: true })
export class Task {
  @Prop({ type: Types.ObjectId, ref: 'Assignment', required: true, index: true })
  assignmentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: false })
  isDone: boolean;

  @Prop({ type: Date, default: null })
  dueDate: Date | null;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ type: Date, default: null })
  completedAt: Date | null;
}

export const TaskSchema = SchemaFactory.createForClass(Task);