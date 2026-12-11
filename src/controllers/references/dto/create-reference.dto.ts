import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateReferenceDto {
  @IsString()
  @IsNotEmpty({ message: 'title is required' })
  @MaxLength(200)
  title: string;

  @IsUrl({ require_protocol: true }, { message: 'url must be a valid link starting with http:// or https://' })
  url: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}