import { Transform, TransformFnParams, Type } from 'class-transformer';
import { IsDate, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { Priority } from '../../../config/enums/assignments.enums';
import { IsAfterField, IsBetweenFields } from '../../../config/validators/date-compare.validator';

export const trimString = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateAssignmentDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'title is required' })
  @MaxLength(150)
  title: string;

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

  @Type(() => Date)
  @IsDate({ message: 'startDate must be a valid date' })
  startDate: Date;

  @Type(() => Date)
  @IsDate({ message: 'deadline must be a valid date' })
  @IsAfterField('startDate')
  deadline: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate({ message: 'targetFinishDate must be a valid date' })
  @IsBetweenFields('startDate', 'deadline')
  targetFinishDate?: Date | null;

  @IsOptional()
  @IsEnum(Priority, { message: 'priority must be one of: low, medium, high' })
  priority?: Priority;
}