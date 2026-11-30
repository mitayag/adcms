import { Module } from '@nestjs/common';
import { AuthModule } from '../identity/auth.module';
import { AdminService } from './admin.service';
import {
  AuditController,
  BranchesController,
  RolesController,
  UsersController,
} from './admin.controller';

@Module({
  imports: [AuthModule],
  controllers: [UsersController, BranchesController, RolesController, AuditController],
  providers: [AdminService],
})
export class AdminModule {}
