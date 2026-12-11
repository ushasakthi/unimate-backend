import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { FileType } from '../config/enums/assignments.enums';

@Schema({ _id: false })
export class FileInfo {
  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileUrl: string;

  // Cloudinary's id for the file - needed to delete it later
  @Prop({ required: true })
  publicId: string;

  @Prop({ type: String, enum: FileType, required: true })
  fileType: FileType;

  @Prop({ required: true })
  size: number; // bytes
}

export const FileInfoSchema = SchemaFactory.createForClass(FileInfo);