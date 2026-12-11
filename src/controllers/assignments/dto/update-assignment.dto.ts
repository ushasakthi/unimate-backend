import { Transform, Type } from 'class-transformer';
import { IsDate, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';
import { Priority } from '../../../config/enums/assignments.enums';
import { IsAfterField, IsBetweenFields } from '../../../config/validators/date-compare.validator';
import { trimString } from './create-assignment.dto';

const isSent = (_obj: object, value: unknown) => value !== undefined;

export class UpdateAssignmentDto {
  @ValidateIf(isSent)
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'title cannot be empty' })
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(100)
  moduleName?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ValidateIf(isSent)
  @Type(() => Date)
  @IsDate({ message: 'startDate must be a valid date' })
  startDate?: Date;

  @ValidateIf(isSent)
  @Type(() => Date)
  @IsDate({ message: 'deadline must be a valid date' })
  @IsAfterField('startDate')
  deadline?: Date;

  @IsOptional() // null = remove the target finish date
  @Type(() => Date)
  @IsDate({ message: 'targetFinishDate must be a valid date' })
  @IsBetweenFields('startDate', 'deadline')
  targetFinishDate?: Date | null;

  @ValidateIf(isSent)
  @IsEnum(Priority, { message: 'priority must be one of: low, medium, high' })
  priority?: Priority;
}