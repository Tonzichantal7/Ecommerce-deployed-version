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
}

const productSchema = new Schema({
  id: { type: String, default: () => uuidv4(), unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  description: String,
  categoryId: { type: String, required: true },
  inStock: { type: Boolean, required: true },
  quantity: { type: Number, required: true, min: 0 },
  vendorId: { type: String, required: true },
  images: { type: [String], default: [] }

});

export default mongoose.model<IProduct>('Product', productSchema);
