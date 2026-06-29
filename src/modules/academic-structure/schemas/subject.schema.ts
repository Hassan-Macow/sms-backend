import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';

@Schema({ timestamps: true, collection: 'subjects' })
export class Subject {
  @Prop({ required: true, trim: true, unique: true, index: true })
  name!: string;

  @Prop({ required: true, trim: true, index: true })
  code!: string;

  @Prop({ type: [Types.ObjectId], ref: 'Grade', default: [] })
  gradeIds!: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Section', default: [] })
  sectionIds!: Types.ObjectId[];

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

export type SubjectDocument = HydratedDocument<Subject>;
export const SubjectSchema = SchemaFactory.createForClass(Subject);
