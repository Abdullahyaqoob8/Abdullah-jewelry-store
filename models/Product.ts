import mongoose, { Schema } from 'mongoose';

export interface IProduct {
  Iid: number; // custom product numerical id from original schema
  weight: number;
  type: 'gold' | 'silver' | 'platinum' | 'other';
  category: string; // e.g. Ring, Earring, Necklace, Pendant, Chain, Bracelet, Payal
  stock: number; // maps to no_of_items/Icopies
  dateAdded: Date;
  image: string; // pro_image
  price: number;
  makingCharges: number; // Imc
}

const ProductSchema = new Schema<IProduct>({
  Iid: { type: Number, required: true, unique: true, index: true },
  weight: { type: Number, required: true, default: 0 },
  type: { type: String, enum: ['gold', 'silver', 'platinum', 'other'], required: true },
  category: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
  dateAdded: { type: Date, default: Date.now },
  image: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  makingCharges: { type: Number, required: true, default: 0 },
});

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
