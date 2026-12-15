import { Field, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';
import { trim } from '../common/transforms.js';

@InputType()
export class LoginInput {
  @Field(() => String)
  @Transform(trim)
  @IsNotEmpty({ message: 'Enter your email.' })
  @IsEmail({}, { message: 'Enter a valid email, like name@company.com.' })
  email!: string;

  @Field(() => String)
  @IsNotEmpty({ message: 'Enter your password.' })
  @MaxLength(128, { message: 'The password must be 128 characters or fewer.' })
  password!: string;
}
