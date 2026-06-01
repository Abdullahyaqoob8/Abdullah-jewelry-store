import mongoose, { Schema } from 'mongoose';

export interface IOrderItem {
  Iid: number;
  category: string;
  type: string;
  weight: number;
  image: string;
  price: number;
  makingCharges: number;
  quantity: number;
  lineTotal: number;
}

export interface IOrder {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZip: string;
  paymentName: string;
  paymentLast4: string;
  items: IOrderItem[];
  totalAmount: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  createdAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  Iid: { type: Number, required: true },
  category: { type: String, required: true },
  type: { type: String, required: true },
  weight: { type: Number, required: true, default: 0 },
  image: { type: String, default: 'default.jpg' },
  price: { type: Number, required: true, default: 0 },
  makingCharges: { type: Number, required: true, default: 0 },
  quantity: { type: Number, required: true, default: 1 },
  lineTotal: { type: Number, required: true, default: 0 },
});

const OrderSchema = new Schema<IOrder>({
  orderNumber: { type: String, required: true, unique: true, index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true, index: true },
  customerAddress: { type: String, required: true },
  customerCity: { type: String, required: true },
  customerState: { type: String, required: true },
  customerZip: { type: String, required: true },
  paymentName: { type: String, required: true },
  paymentLast4: { type: String, required: true },
  items: { type: [OrderItemSchema], required: true },
  totalAmount: { type: Number, required: true, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'paid', 'shipped', 'completed', 'cancelled'],
    default: 'pending',
    index: true,
  },
  createdAt: { type: Date, default: Date.now, index: true },
});

export default mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
