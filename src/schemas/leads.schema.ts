import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Lead {
  @Prop()
  phone: string;

  @Prop()
  project: string;

  @Prop({
    type: String,
    enum: ['Google', 'Meta', 'WhatsApp', 'Other'],
    default: 'Other',
  })
  source: 'Google' | 'Meta' | 'WhatsApp' | 'Other';

  @Prop({
    type: String,
    enum: ['New', 'Contacted', 'Meeting', 'Closed', 'Junk'],
    default: 'New',
  })
  status: 'New' | 'Contacted' | 'Meeting' | 'Closed' | 'Junk';

  @Prop({ type: String, ref: 'User', required: false })
  assigned?: string;
}

export const LeadSchema = SchemaFactory.createForClass(Lead);
