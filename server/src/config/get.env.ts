// Reads the settings from server/.env.
// Stops the server straight away, with a clear message, if one is missing.

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name} in server/.env. See server/.env.example.`);
  }
  return value;
}

export function getEnv() {
  return {
    db: {
      host: required('DB_HOST'),
      port: Number(required('DB_PORT')),
      user: required('DB_USER'),
      password: required('DB_PASSWORD'),
      name: required('DB_NAME'),
    },
    jwtSecret: required('JWT_SECRET'),
  };
}
