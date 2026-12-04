import { NestFactory } from '@nestjs/core';
import { AppModule} from './app.module.js';

async function bootstrap() {
  process.loadEnvFile();
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000, '127.0.0.1'); // 127 part changes who can connect, for this case, only my device can connect
}
await bootstrap();
