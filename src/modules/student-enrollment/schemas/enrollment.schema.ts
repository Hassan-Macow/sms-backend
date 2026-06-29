import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { EnrollmentStatus } from '../enums/enrollment-status.enum';

@Schema({ timestamps: true, collection: 'enrollments' })
export class Enrollment {
  @Prop({ type: Types.ObjectId, ref: 'Student', required: true, index: true })
  studentId!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'AcademicYear',
    required: true,
    index: true,
  })
  academicYearId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Grade', required: true, index: true })
  gradeId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Section', required: true, index: true })
  sectionId!: Types.ObjectId;

  @Prop({ required: true, index: true })
  enrolledAt!: Date;

  @Prop({
    enum: EnrollmentStatus,
    default: EnrollmentStatus.ACTIVE,
    index: true,
  })
  status!: EnrollmentStatus;

  @Prop({ trim: true, default: null })
  notes!: string | null;
}

export type EnrollmentDocument = HydratedDocument<Enrollment>;
export const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);

EnrollmentSchema.index({ studentId: 1, academicYearId: 1 }, { unique: true });
