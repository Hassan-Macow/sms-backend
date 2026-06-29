import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { StudentGender } from '../enums/student-gender.enum';
import { StudentStatus } from '../enums/student-status.enum';

@Schema({ timestamps: true, collection: 'students' })
export class Student {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  })
  userId!: Types.ObjectId;

  @Prop({ required: true, trim: true, unique: true, index: true })
  admissionNumber!: string;

  @Prop({ required: true, index: true })
  dateOfBirth!: Date;

  @Prop({ required: true, enum: StudentGender, index: true })
  gender!: StudentGender;

  @Prop({ type: Types.ObjectId, ref: 'Grade', default: null, index: true })
  gradeId!: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, ref: 'Section', default: null, index: true })
  sectionId!: Types.ObjectId | null;

  @Prop({ type: [Types.ObjectId], ref: 'Parent', default: [] })
  parentIds!: Types.ObjectId[];

  @Prop({ required: true, index: true })
  enrollmentDate!: Date;

  @Prop({ trim: true, default: null })
  address!: string | null;

  @Prop({ trim: true, default: null })
  emergencyContact!: string | null;

  @Prop({ enum: StudentStatus, default: StudentStatus.ACTIVE, index: true })
  status!: StudentStatus;

  @Prop({ default: true })
  isActive!: boolean;
}

export type StudentDocument = HydratedDocument<Student>;
export const StudentSchema = SchemaFactory.createForClass(Student);
