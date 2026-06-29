import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';

@Schema({ timestamps: true, collection: 'academic_years' })
export class AcademicYear {
  @Prop({ required: true, trim: true, unique: true, index: true })
  name!: string;

  @Prop({ required: true, min: 1900, max: 3000, index: true })
  startYear!: number;

  @Prop({ required: true, min: 1900, max: 3000, index: true })
  endYear!: number;

  @Prop({ default: AcademicStatus.ACTIVE, enum: AcademicStatus, index: true })
  status!: AcademicStatus;

  @Prop({ default: false })
  isCurrent!: boolean;
}

export type AcademicYearDocument = HydratedDocument<AcademicYear>;
export const AcademicYearSchema = SchemaFactory.createForClass(AcademicYear);
