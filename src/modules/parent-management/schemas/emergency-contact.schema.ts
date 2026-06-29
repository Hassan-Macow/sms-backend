import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class EmergencyContact {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, trim: true })
  phone!: string;

  @Prop({ trim: true, lowercase: true, default: null })
  email!: string | null;

  @Prop({ required: true, trim: true })
  relationship!: string;
}

export const EmergencyContactSchema = SchemaFactory.createForClass(EmergencyContact);
