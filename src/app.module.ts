import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './controllers/auth/auth.module';
import { JwtAuthGuard } from './config/guards/jwt-auth.guard';
import { APP_GUARD } from '@nestjs/core';
import { AssignmentsModule } from './controllers/assignments/assignments.module';
import { TasksModule } from './controllers/tasks/tasks.module';
import { ReferencesModule } from './controllers/references/references.module';
import { DashboardModule } from './controllers/dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
      }),
    }),
    AuthModule,
    AssignmentsModule,
    TasksModule,
    ReferencesModule,
    DashboardModule
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AppModule {}