import { TransformFnParams } from 'class-transformer';

// Removes spaces at both ends of text. Use with @Transform(trim).
export const trim = ({ value }: TransformFnParams) =>
  typeof value === 'string' ? value.trim() : value;
