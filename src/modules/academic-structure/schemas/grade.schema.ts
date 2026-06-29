import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';

@Schema({ timestamps: true, collection: 'grades' })
export class Grade {
  @Prop({ required: true, trim: true, unique: true, index: true })
  name!: string;

  @Prop({ required: true, min: 1, max: 20, index: true })
  level!: number;

  @Prop({
    type: Types.ObjectId,
    ref: 'AcademicYear',
    required: true,
    index: true,
  })
  academicYearId!: Types.ObjectId;

  @Prop({ default: AcademicStatus.ACTIVE, enum: AcademicStatus, index: true })
  status!: AcademicStatus;
}

export type GradeDocument = HydratedDocument<Grade>;
export const GradeSchema = SchemaFactory.createForClass(Grade);
