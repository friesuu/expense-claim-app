import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { getEnv } from '../config/get.env.js';
import { UserModule } from '../user/user.module.js';
import { AuthResolver } from './auth.resolver.js';
import { AuthService } from './auth.service.js';
import { SESSION_DURATION_SECONDS } from './auth.constant.js';

@Module({
  providers: [AuthService, AuthResolver],
  imports: [
    UserModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: getEnv().jwtSecret,
        signOptions: { expiresIn: SESSION_DURATION_SECONDS },
      }),
    }),
  ],
})
export class AuthModule {}
