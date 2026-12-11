import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min, ValidateIf } from 'class-validator';

const isSent = (_obj: object, value: unknown) => value !== undefined;

export class UpdateTaskDto {
  @ValidateIf(isSent)
  @IsString()
  @IsNotEmpty({ message: 'title cannot be empty' })
  @MaxLength(200)
  title?: string;

  @IsOptional() // null = remove the due date
  @Type(() => Date)
  @IsDate({ message: 'dueDate must be a valid date' })
  dueDate?: Date | null;

  @ValidateIf(isSent)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ValidateIf(isSent)
  @IsBoolean({ message: 'isDone must be true or false' })
  isDone?: boolean;
}