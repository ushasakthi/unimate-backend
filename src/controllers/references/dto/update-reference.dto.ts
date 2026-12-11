import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength, ValidateIf } from 'class-validator';

const isSent = (_obj: object, value: unknown) => value !== undefined;

export class UpdateReferenceDto {
  @ValidateIf(isSent)
  @IsString()
  @IsNotEmpty({ message: 'title cannot be empty' })
  @MaxLength(200)
  title?: string;

  @ValidateIf(isSent)
  @IsUrl({ require_protocol: true }, { message: 'url must be a valid link starting with http:// or https://' })
  url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}