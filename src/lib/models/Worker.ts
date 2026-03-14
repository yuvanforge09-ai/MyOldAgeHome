import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITimetableEntry {
  time: string; // e.g., '08:00 AM'
  task: string;
}

export interface ITabletScheduleEntry {
  patientName: string;
  tabletName: string;
  time: string; // e.g., '10:00 AM'
}

export interface IWorker extends Document {
  name: string;
  designation: 'Caretaker' | 'Nurse';
  telegramChatId: string;
  phoneNumber: string;
  timetable: ITimetableEntry[];
  tabletSchedule: ITabletScheduleEntry[];
}

const WorkerSchema: Schema = new Schema({
  name: { type: String, required: true },
  designation: { type: String, enum: ['Caretaker', 'Nurse'], required: true },
  telegramChatId: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  timetable: [{ time: String, task: String }],
  tabletSchedule: [{ patientName: String, tabletName: String, time: String }],
}, {
  timestamps: true,
});

export const Worker: Model<IWorker> = mongoose.models.Worker || mongoose.model<IWorker>('Worker', WorkerSchema);
