import mongoose, { Schema } from 'mongoose';

export interface ICustomer {
  Cid: string; // custom customer alphanumeric id from original schema
  name: string; // Cname
  address: string; // Caddress
  phone: string; // Cphoneno
  dateAdded: Date;
}

const CustomerSchema = new Schema<ICustomer>({
  Cid: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  dateAdded: { type: Date, default: Date.now },
});

export default mongoose.models.Customer || mongoose.model<ICustomer>('Customer', CustomerSchema);
