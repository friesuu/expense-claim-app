import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  process.loadEnvFile();
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  // Check every incoming input against its DTO's rules
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,

      exceptionFactory: (errors) =>
        new BadRequestException(
          errors.flatMap((e) => Object.values(e.constraints ?? {})).join(' '),
        ),
    }),
  );

  app.enableCors({
    // Any port, but only on this computer
    origin: /^http:\/\/(localhost|127\.0\.0\.1):\d+$/,
    allowedHeaders: ['Content-Type', 'x-user-id'],
    credentials: true, // Let the browser send login cookie across ports
  });

  await app.listen(process.env.PORT ?? 3000, '127.0.0.1'); // 127 part changes who can connect, for this case, only my device can connect
}
await bootstrap();
