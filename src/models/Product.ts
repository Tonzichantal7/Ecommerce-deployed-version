import mongoose, { Schema, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IProduct extends Document {
  id: string;
  name: string;
  price: number;
  description?: string;
  categoryId: string;
  inStock: boolean;
  quantity: number;
  vendorId: string;
  images: string[];
  averageRating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema({
  id: { type: String, default: () => uuidv4(), unique: true, index: true },
  name: { type: String, required: true, index: true },
  price: { type: Number, required: true, min: 0, index: true },
  description: String,
  categoryId: { type: String, required: true, index: true },
  inStock: { type: Boolean, required: true, index: true },
  quantity: { type: Number, required: true, min: 0 },
  vendorId: { type: String, required: true, index: true },
  images: { type: [String], default: [] },
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false, index: true },
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
});

productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ categoryId: 1, price: 1 });
productSchema.index({ vendorId: 1, createdAt: -1 });

export default mongoose.model<IProduct>('Product', productSchema);