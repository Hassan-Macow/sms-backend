import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { TeacherStatus } from '../enums/teacher-status.enum';

@Schema({ timestamps: true, collection: 'teachers' })
export class Teacher {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  })
  userId!: Types.ObjectId;

  @Prop({ required: true, trim: true, unique: true, index: true })
  employeeId!: string;

  @Prop({ required: true, trim: true })
  qualification!: string;

  @Prop({ required: true, trim: true })
  specialization!: string;

  @Prop({ default: null })
  bio!: string | null;

  @Prop({ type: [Types.ObjectId], ref: 'Subject', default: [] })
  subjectIds!: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Section', default: [] })
  sectionIds!: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Grade', default: [] })
  classIds!: Types.ObjectId[];

  @Prop({ enum: TeacherStatus, default: TeacherStatus.ACTIVE, index: true })
  status!: TeacherStatus;

  @Prop({ default: true })
  isActive!: boolean;
}

export type TeacherDocument = HydratedDocument<Teacher>;
export const TeacherSchema = SchemaFactory.createForClass(Teacher);
