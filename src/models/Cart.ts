import mongoose, { Schema, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

interface ICartItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
}

export interface ICart extends Document {
  id: string;
  userId: string;
  items: ICartItem[];
  updatedAt: Date;
}

const cartItemSchema = new Schema({
  id: { type: String, default: () => uuidv4() },
  productId: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true }
}, { _id: false });

const cartSchema = new Schema({
  id: { type: String, default: () => uuidv4(), unique: true },
  userId: { type: String, required: true, unique: true },
  items: [cartItemSchema],
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model<ICart>('Cart', cartSchema);
