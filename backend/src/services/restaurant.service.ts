import { RestaurantInfo } from "../models/RestaurantInfo.model";
import { ApiError } from "../middleware/error.middleware";
import { UpdateRestaurantInfoInput } from "../schemas/restaurant.schema";

export async function getRestaurantInfo() {
  const info = await RestaurantInfo.findOne();
  if (!info) {
    throw new ApiError(404, "Restaurant information not configured", "NOT_FOUND");
  }
  return info;
}

export async function updateRestaurantInfo(input: UpdateRestaurantInfoInput) {
  const updated = await RestaurantInfo.findOneAndUpdate({}, input, {
    new: true,
    runValidators: true,
  });
  if (!updated) {
    throw new ApiError(404, "Restaurant information not configured (run the seed)", "NOT_FOUND");
  }
  return updated;
}
