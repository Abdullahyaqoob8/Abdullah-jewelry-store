import mongoose, { Schema } from 'mongoose';

export interface IMetalRate {
  id: number; // 1 as primary
  gold: number;
  silver: number;
  platinum: number;
  lastUpdated: Date;
}

const MetalRateSchema = new Schema<IMetalRate>({
  id: { type: Number, required: true, unique: true, default: 1 },
  gold: { type: Number, required: true, default: 6200 },
  silver: { type: Number, required: true, default: 75 },
  platinum: { type: Number, required: true, default: 3200 },
  lastUpdated: { type: Date, default: Date.now },
});

export default mongoose.models.MetalRate || 
  mongoose.model<IMetalRate>('MetalRate', MetalRateSchema);
