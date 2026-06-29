import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { ParentStatus } from '../enums/parent-status.enum';
import { EmergencyContact, EmergencyContactSchema } from './emergency-contact.schema';

@Schema({ timestamps: true, collection: 'parents' })
export class Parent {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  })
  userId!: Types.ObjectId;

  @Prop({ trim: true, default: null })
  occupation!: string | null;

  @Prop({ trim: true, default: null })
  address!: string | null;

  @Prop({ type: [EmergencyContactSchema], default: [] })
  emergencyContacts!: EmergencyContact[];

  @Prop({ type: [Types.ObjectId], ref: 'Student', default: [] })
  studentIds!: Types.ObjectId[];

  @Prop({ enum: ParentStatus, default: ParentStatus.ACTIVE, index: true })
  status!: ParentStatus;

  @Prop({ default: true })
  isActive!: boolean;
}

export type ParentDocument = HydratedDocument<Parent>;
export const ParentSchema = SchemaFactory.createForClass(Parent);
