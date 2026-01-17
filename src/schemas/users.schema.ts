import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ type: String, enum: ['ADMIN', 'AGENT'], default: 'AGENT' })
  role: 'ADMIN' | 'AGENT';
}

export const UserSchema = SchemaFactory.createForClass(User);
