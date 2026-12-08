import { TransformFnParams } from 'class-transformer';

// Removes spaces at both ends of text. Use with @Transform(trim).
export const trim = ({ value }: TransformFnParams) =>
  typeof value === 'string' ? value.trim() : value;

// Trims text, and turns blank text into null ("no value").
export const trimToNull = ({ value }: TransformFnParams) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
};
