import mongoose, { Schema } from 'mongoose';

export interface ISupplier {
  Sid: number; // custom supplier numerical id
  name: string; // Sname
  address: string; // Saddress
  phone: string; // Sphoneno
  dateAdded: Date; // Sdate
}

const SupplierSchema = new Schema<ISupplier>({
  Sid: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  dateAdded: { type: Date, default: Date.now },
});

export default mongoose.models.Supplier || mongoose.model<ISupplier>('Supplier', SupplierSchema);
