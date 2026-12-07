import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { getEnv } from './get.env.js';

export function databaseConfig(): TypeOrmModuleOptions {
  const { db } = getEnv();

  return {
    type: 'postgres',
    host: db.host,
    port: db.port,
    username: db.user,
    password: db.password,
    database: db.name,
    autoLoadEntities: true,
    // Never let TypeORM change the tables. The SQL files in /sql do that.
    synchronize: false,
  };
}
