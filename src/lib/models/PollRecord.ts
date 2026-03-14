import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPollRecord extends Document {
  workerId: mongoose.Types.ObjectId;
  type: 'timetable' | 'tablet';
  entryDetails: any; // Storing the task or tablet info
  scheduledTime: string; // The original time string
  pollMessageId: string; // ID returned by Telegram to track poll responses
  telegramChatId: string;
  status: 'pending' | 'completed' | 'reminded' | 'escalated';
  sentAt: Date;
  remindedAt?: Date;
  date: string; // YYYY-MM-DD format to easily query daily records
}

const PollRecordSchema: Schema = new Schema({
  workerId: { type: Schema.Types.ObjectId, ref: 'Worker', required: true },
  type: { type: String, enum: ['timetable', 'tablet'], required: true },
  entryDetails: { type: Schema.Types.Mixed, required: true },
  scheduledTime: { type: String, required: true },
  pollMessageId: { type: String, required: true },
  telegramChatId: { type: String, required: true },
  status: { type: String, enum: ['pending', 'completed', 'reminded', 'escalated'], default: 'pending' },
  sentAt: { type: Date, required: true },
  remindedAt: { type: Date },
  date: { type: String, required: true },
}, {
  timestamps: true,
});

export const PollRecord: Model<IPollRecord> = mongoose.models.PollRecord || mongoose.model<IPollRecord>('PollRecord', PollRecordSchema);
