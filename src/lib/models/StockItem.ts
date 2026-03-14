import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStockItem extends Document {
  name: string;
  quantity: number;
}

const StockItemSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  quantity: { type: Number, required: true, default: 0 },
}, {
  timestamps: true,
});

export const StockItem: Model<IStockItem> = mongoose.models.StockItem || mongoose.model<IStockItem>('StockItem', StockItemSchema);
