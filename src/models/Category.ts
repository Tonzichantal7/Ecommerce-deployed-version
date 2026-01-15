import mongoose, { Schema, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ICategory extends Document {
  id: string;
  name: string;
  description?: string;
}

const categorySchema = new Schema({
  id: { type: String, default: () => uuidv4(), unique: true },
  name: { type: String, required: true },
  description: String
});

export default mongoose.model<ICategory>('Category', categorySchema);
