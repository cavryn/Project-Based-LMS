import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Course } from './entities/course.entity.js';
import { ClassRoom } from './entities/class-room.entity.js';
import { ClassMember } from './entities/class-member.entity.js';
import { User } from '../users/entities/user.entity.js';
import { CoursesController } from './courses.controller.js';
import { CoursesService } from './courses.service.js';

@Module({
  imports: [MikroOrmModule.forFeature([Course, ClassRoom, ClassMember, User])],
  controllers: [CoursesController],
  providers: [CoursesService],
  exports: [MikroOrmModule, CoursesService],
})
export class CoursesModule {}
