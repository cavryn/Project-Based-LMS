import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Course } from './entities/course.entity.js';
import { ClassRoom } from './entities/class-room.entity.js';
import { ClassMember } from './entities/class-member.entity.js';

@Module({
  imports: [MikroOrmModule.forFeature([Course, ClassRoom, ClassMember])],
  exports: [MikroOrmModule],
})
export class CoursesModule {}
