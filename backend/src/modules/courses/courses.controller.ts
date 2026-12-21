import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CoursesService } from './courses.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { CreateClassRoomDto } from './dto/create-class-room.dto.js';
import { JoinClassByCodeDto } from './dto/join-class-by-code.dto.js';
import { EnrollStudentsDto } from './dto/enroll-students.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

interface AuthRequest {
  user: {
    sub: string;
    email: string;
    role: UserRole;
  };
}

@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // =========================================================================
  // ENDPOINT KELAS & DASHBOARD (Ditaruh sebelum route ':id')
  // =========================================================================

  @Get('classes/my-classes')
  getMyClassesByRole(@Request() req: AuthRequest) {
    return this.coursesService.getMyClassesByRole(req.user.sub, req.user.role);
  }

  @Get('classes/teaching')
  @Roles(UserRole.DOSEN)
  getLecturerCreatedClasses(@Request() req: AuthRequest) {
    return this.coursesService.getLecturerCreatedClasses(req.user.sub);
  }

  @Get('classes/enrolled')
  @Roles(UserRole.MAHASISWA)
  getStudentEnrolledClasses(@Request() req: AuthRequest) {
    return this.coursesService.getStudentEnrolledClasses(req.user.sub);
  }

  @Post('classes/join')
  @Roles(UserRole.MAHASISWA)
  @HttpCode(HttpStatus.OK)
  joinClassByCode(
    @Request() req: AuthRequest,
    @Body() dto: JoinClassByCodeDto,
  ) {
    return this.coursesService.joinClassByCode(req.user.sub, dto);
  }

  @Post('classes/:classId/enroll')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.OK)
  enrollStudents(
    @Param('classId') classId: string,
    @Request() req: AuthRequest,
    @Body() dto: EnrollStudentsDto,
  ) {
    return this.coursesService.enrollStudents(classId, req.user.sub, dto);
  }

  @Patch('classes/:classId/regenerate-code')
  @Roles(UserRole.DOSEN)
  regenerateClassCode(
    @Param('classId') classId: string,
    @Request() req: AuthRequest,
  ) {
    return this.coursesService.regenerateClassCode(classId, req.user.sub);
  }

  @Get('classes/:classId/members')
  getClassMembers(
    @Param('classId') classId: string,
    @Request() req: AuthRequest,
  ) {
    return this.coursesService.getClassMembers(
      classId,
      req.user.sub,
      req.user.role,
    );
  }

  @Get('classes/:classId')
  getClassDetail(
    @Param('classId') classId: string,
    @Request() req: AuthRequest,
  ) {
    return this.coursesService.getClassDetail(
      classId,
      req.user.sub,
      req.user.role,
    );
  }

  // =========================================================================
  // ENDPOINT CRUD MATA KULIAH (KHUSUS DOSEN UNTUK WRITE)
  // =========================================================================

  @Post()
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  createCourse(@Request() req: AuthRequest, @Body() dto: CreateCourseDto) {
    return this.coursesService.createCourse(req.user.sub, dto);
  }

  @Get()
  findMyCourses(@Request() req: AuthRequest) {
    return this.coursesService.findMyCourses(req.user.sub, req.user.role);
  }

  @Post(':courseId/classes')
  @Roles(UserRole.DOSEN)
  @HttpCode(HttpStatus.CREATED)
  createClassRoom(
    @Param('courseId') courseId: string,
    @Request() req: AuthRequest,
    @Body() dto: CreateClassRoomDto,
  ) {
    return this.coursesService.createClassRoom(courseId, req.user.sub, dto);
  }

  @Get(':id')
  findCourseById(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.coursesService.findCourseById(id, req.user.sub, req.user.role);
  }

  @Patch(':id')
  @Roles(UserRole.DOSEN)
  updateCourse(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.coursesService.updateCourse(id, req.user.sub, dto);
  }

  @Delete(':id')
  @Roles(UserRole.DOSEN)
  deleteCourse(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.coursesService.deleteCourse(id, req.user.sub);
  }
}
