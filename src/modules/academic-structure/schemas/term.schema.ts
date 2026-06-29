import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { AcademicStatus } from '../enums/academic-status.enum';

@Schema({ timestamps: true, collection: 'terms' })
export class Term {
  @Prop({ required: true, trim: true, index: true })
  name!: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'AcademicYear',
    required: true,
    index: true,
  })
  academicYearId!: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 4, index: true })
  termNumber!: number;

  @Prop({ required: true })
  startDate!: Date;

  @Prop({ required: true })
  endDate!: Date;

  @Prop({ default: AcademicStatus.ACTIVE, enum: AcademicStatus, index: true })
  status!: AcademicStatus;
}

export type TermDocument = HydratedDocument<Term>;
export const TermSchema = SchemaFactory.createForClass(Term);
