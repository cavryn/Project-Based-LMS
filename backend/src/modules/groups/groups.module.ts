import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Group } from './entities/group.entity.js';
import { GroupMember } from './entities/group-member.entity.js';
import { Project } from '../projects/entities/project.entity.js';
import { ClassRoom } from '../courses/entities/class-room.entity.js';
import { ClassMember } from '../courses/entities/class-member.entity.js';
import { User } from '../users/entities/user.entity.js';
import { GroupsController } from './groups.controller.js';
import { GroupsService } from './groups.service.js';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      Group,
      GroupMember,
      Project,
      ClassRoom,
      ClassMember,
      User,
    ]),
  ],
  controllers: [GroupsController],
  providers: [GroupsService],
  exports: [MikroOrmModule, GroupsService],
})
export class GroupsModule {}
