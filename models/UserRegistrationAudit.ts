import mongoose, { Schema } from 'mongoose';

export interface IUserRegistrationAudit {
  username: string;
  email: string;
  passwordHash: string;
  update_status: string;
  registration_time: Date;
}

const UserRegistrationAuditSchema = new Schema<IUserRegistrationAudit>({
  username: { type: String, required: true },
  email: { type: String, required: true },
  passwordHash: { type: String, required: true },
  update_status: { type: String, default: 'New user Registered' },
  registration_time: { type: Date, default: Date.now },
});

export default mongoose.models.UserRegistrationAudit || 
  mongoose.model<IUserRegistrationAudit>('UserRegistrationAudit', UserRegistrationAuditSchema);
