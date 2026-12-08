import { InputType, Field, ID } from '@nestjs/graphql';
import { IsOptional, IsUUID, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

@InputType()
export class CreateClaimInput {
  // @Field(() => ID)
  // @IsUUID()
  // ownerId!: string;

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  })
  @IsOptional()
  @MaxLength(200, { message: 'Title must be 200 characters or fewer. ' })
  title?: string | null;
}
