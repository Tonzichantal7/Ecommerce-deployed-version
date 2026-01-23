import mongoose, { Schema, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ICategory extends Document {
  id: string;
  name: string;
  description?: string;
}

const categorySchema = new Schema({
  id: { type: String, default: () => uuidv4(), unique: true, index: true },
  name: { type: String, required: true, index: true },
  description: String
});

categorySchema.index({ name: 'text' });

export default mongoose.model<ICategory>('Category', categorySchema);