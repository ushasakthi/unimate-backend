import { IsEnum } from 'class-validator';
import { AssignmentStatus } from '../../../config/enums/assignments.enums';

export class UpdateStatusDto {
  @IsEnum(AssignmentStatus, { message: 'status must be one of: not_started, in_progress, submitted' })
  status: AssignmentStatus;
}