import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { FileType } from '../config/enums/assignments.enums';

export type AttachmentDocument = HydratedDocument<Attachment>;

@Schema({ timestamps: true })
export class Attachment {
  @Prop({ type: Types.ObjectId, ref: 'Assignment', required: true, index: true })
  assignmentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileUrl: string;

  @Prop({ required: true })
  publicId: string; // Cloudinary id, for deleting

  @Prop({ type: String, enum: FileType, required: true })
  fileType: FileType;

  @Prop({ required: true })
  size: number; // bytes
}

export const AttachmentSchema = SchemaFactory.createForClass(Attachment);