import mongoose, { Schema } from 'mongoose';

export interface IInvoiceItem {
  Iid: number;
  weight: number;
  type: string;
  category: string;
  makingCharges: number;
  price: number;
  amount: number;
}

export interface IInvoice {
  Bid: number; // custom bill numerical id
  Bdate: Date;
  Bcid: string; // customer Cid
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  items: IInvoiceItem[];
  totalAmount: number;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>({
  Iid: { type: Number, required: true },
  weight: { type: Number, required: true, default: 0 },
  type: { type: String, required: true },
  category: { type: String, required: true },
  makingCharges: { type: Number, required: true, default: 0 },
  price: { type: Number, required: true, default: 0 },
  amount: { type: Number, required: true, default: 0 },
});

const InvoiceSchema = new Schema<IInvoice>({
  Bid: { type: Number, required: true, unique: true, index: true },
  Bdate: { type: Date, required: true, default: Date.now },
  Bcid: { type: String, required: true, index: true },
  customerName: { type: String, required: true },
  customerAddress: { type: String, required: true },
  customerPhone: { type: String, required: true },
  items: { type: [InvoiceItemSchema], required: true },
  totalAmount: { type: Number, required: true, default: 0 },
});

export default mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', InvoiceSchema);
