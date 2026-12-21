import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import databaseConfig from './config/database.config.js';
import { User } from './modules/users/entities/user.entity.js';
import { Course } from './modules/courses/entities/course.entity.js';
import { ClassRoom } from './modules/courses/entities/class-room.entity.js';
import { ClassMember } from './modules/courses/entities/class-member.entity.js';
import { Project } from './modules/projects/entities/project.entity.js';
import { ProjectTemplate } from './modules/projects/entities/project-template.entity.js';
import { Group } from './modules/groups/entities/group.entity.js';
import { GroupMember } from './modules/groups/entities/group-member.entity.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { CoursesModule } from './modules/courses/courses.module.js';
import { GroupsModule } from './modules/groups/groups.module.js';
import { ProjectsModule } from './modules/projects/projects.module.js';
import { RubricsModule } from './modules/rubrics/rubrics.module.js';
import { AssessmentsModule } from './modules/assessments/assessments.module.js';
import { GradesModule } from './modules/grades/grades.module.js';
import { DiscussionsModule } from './modules/discussions/discussions.module.js';
import { ExportsModule } from './modules/exports/exports.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    MikroOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        driver: PostgreSqlDriver,
        clientUrl: configService.get<string>('database.url'),
        entities: [
          User,
          Course,
          ClassRoom,
          ClassMember,
          Project,
          ProjectTemplate,
          Group,
          GroupMember,
        ],
        debug: process.env.NODE_ENV !== 'production',
      }),
    }),
    AuthModule,
    UsersModule,
    CoursesModule,
    GroupsModule,
    ProjectsModule,
    RubricsModule,
    AssessmentsModule,
    GradesModule,
    DiscussionsModule,
    ExportsModule,
  ],
})
export class AppModule {}
