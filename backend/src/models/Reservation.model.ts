import { Schema, model, Document } from "mongoose";
import { ReservationStatus } from "../types";
import { applyToJSON } from "./toJSON";

export interface IReservation extends Document {
  name: string;
  phone: string;
  date: Date;
  time: string;
  guests: number;
  comment?: string;
  status: ReservationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const reservationSchema = new Schema<IReservation>(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    guests: { type: Number, required: true, min: 1 },
    comment: { type: String },
    status: {
      type: String,
      enum: Object.values(ReservationStatus),
      default: ReservationStatus.PENDING,
    },
  },
  { timestamps: true }
);

reservationSchema.index({ status: 1 });
reservationSchema.index({ date: 1 });
reservationSchema.index({ createdAt: 1 });

applyToJSON(reservationSchema);

export const Reservation = model<IReservation>("Reservation", reservationSchema);
