import { Transform, TransformFnParams } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { AssignmentStatus, Priority } from '../../../config/enums/assignments.enums';

const emptyToUndefined = ({ value }: TransformFnParams): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

export class QueryAssignmentsDto {
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(AssignmentStatus, { message: 'status must be one of: not_started, in_progress, submitted' })
  status?: AssignmentStatus;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(Priority, { message: 'priority must be one of: low, medium, high' })
  priority?: Priority;
}