import mongoose, { Schema } from 'mongoose';

export interface IContactMessage {
  name: string; // Name
  city: string; // City
  email: string; // Email
  message: string; // Message
  dateReceived: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>({
  name: { type: String, required: true },
  city: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  dateReceived: { type: Date, default: Date.now },
});

export default mongoose.models.ContactMessage || 
  mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema);
