import mongoose, { Schema } from 'mongoose';
import UserRegistrationAudit from './UserRegistrationAudit';

export interface IUser {
  username: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

// Simulating SQL TRIGGER: `user_registration_update` after user insert
UserSchema.post('save', async function (doc) {
  try {
    await UserRegistrationAudit.create({
      username: doc.username,
      email: doc.email,
      passwordHash: doc.passwordHash,
      update_status: 'New user Registered',
      registration_time: new Date(),
    });
  } catch (error) {
    console.error('Trigger simulation failed for UserRegistrationAudit:', error);
  }
});

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
