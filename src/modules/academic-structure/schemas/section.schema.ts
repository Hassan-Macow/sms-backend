import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';

@Schema({ timestamps: true, collection: 'sections' })
export class Section {
  @Prop({ required: true, trim: true, index: true })
  name!: string;

  @Prop({ type: Types.ObjectId, ref: 'Grade', required: true, index: true })
  gradeId!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'AcademicYear',
    required: true,
    index: true,
  })
  academicYearId!: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 500, index: true })
  capacity!: number;

  @Prop({ default: AcademicStatus.ACTIVE, enum: AcademicStatus, index: true })
  status!: AcademicStatus;
}

export type SectionDocument = HydratedDocument<Section>;
export const SectionSchema = SchemaFactory.createForClass(Section);
