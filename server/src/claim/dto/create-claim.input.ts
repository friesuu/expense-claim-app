import { InputType, Field } from '@nestjs/graphql';
import { IsOptional, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { trimToNull } from '../../common/transforms.js';

@InputType()
export class CreateClaimInput {
  @Field(() => String, { nullable: true })
  @Transform(trimToNull)
  @IsOptional()
  @MaxLength(200, { message: 'The title must be 200 characters or fewer.' })
  title?: string | null;
}
