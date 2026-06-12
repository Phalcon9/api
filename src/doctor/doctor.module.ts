import { Module } from '@nestjs/common';
import { DoctorPortalService } from './doctor.service';
import { DoctorPortalController } from './doctor.controller';

@Module({
  controllers: [DoctorPortalController],
  providers: [DoctorPortalService],
})
export class DoctorPortalModule {}
