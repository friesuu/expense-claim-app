import * as argon2 from 'argon2';
export const hashPassword = (password: string) => argon2.hash(password);
export const checkPassword = (hash: string, password: string) =>
  argon2.verify(hash, password);
export const DUMMY_PASSWORD_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$Te0N44uHaeui+fJ3cDlkZQ$2EhzoTmU1jxOzBwFlU/f6CvrmYEMaur55ooIXrrZa24';
