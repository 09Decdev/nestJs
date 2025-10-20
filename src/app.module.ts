import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { seconds, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JwtThrottlerGuard } from './auth/jwt-throttler.guard';
import { User } from './user/user.entity';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { MinioClientModule } from './minio-client/minio-client.module';
import { FileUploadModule } from './file-upload/file-upload.module';
import { FileEntity } from './file-upload/file.enitty';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'nguyenhungvy09',
      database: 'baseApi',
      entities: [User,FileEntity],
      synchronize: true,
    }),
    FileUploadModule,
    AuthModule,
    UserModule,
    JwtModule.register({
      secret: process.env.ACCESS_TOKEN_SECRET,
      global: true,
    }),

    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: seconds(8),
          limit: 20,
          blockDuration: seconds(30),
        },
        {
          name: 'medium',
          ttl: seconds(30),
          limit: 10,
        },
        {
          name: 'long',
          ttl: seconds(60),
          limit: 20,
        },
      ],
      storage: new ThrottlerStorageRedisService(),
    }),

    MinioClientModule,

    FileUploadModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtThrottlerGuard,
    },
  ],
})
export class AppModule {}
