import { Schema, model, Document } from "mongoose";
import { applyToJSON } from "./toJSON";

export interface IRestaurantInfo extends Document {
  nameRu: string;
  nameEn: string;
  nameJa: string;
  descriptionRu?: string;
  descriptionEn?: string;
  descriptionJa?: string;
  address: string;
  phone: string;
  email: string;
  openingHours: Record<string, string>;
  latitude: number;
  longitude: number;
  instagram?: string;
  telegram?: string;
  updatedAt: Date;
}

const restaurantInfoSchema = new Schema<IRestaurantInfo>(
  {
    nameRu: { type: String, required: true },
    nameEn: { type: String, required: true },
    nameJa: { type: String, required: true },
    descriptionRu: { type: String },
    descriptionEn: { type: String },
    descriptionJa: { type: String },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    openingHours: { type: Schema.Types.Mixed, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    instagram: { type: String },
    telegram: { type: String },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

applyToJSON(restaurantInfoSchema);

export const RestaurantInfo = model<IRestaurantInfo>("RestaurantInfo", restaurantInfoSchema);
