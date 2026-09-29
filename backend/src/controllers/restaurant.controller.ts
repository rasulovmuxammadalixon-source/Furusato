import { Request, Response, NextFunction } from "express";
import * as restaurantService from "../services/restaurant.service";
import { sendSuccess } from "../utils/response";
import { localize } from "../utils/i18n";

export async function getRestaurantInfoHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const info = await restaurantService.getRestaurantInfo();
    sendSuccess(res, localize(info, ["name", "description"], req.lang));
  } catch (err) {
    next(err);
  }
}

// ---- Admin ----

export async function getRestaurantInfoAdminHandler(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Raw document: all translations, so the admin form can edit each language.
    sendSuccess(res, await restaurantService.getRestaurantInfo());
  } catch (err) {
    next(err);
  }
}

export async function updateRestaurantInfoHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    sendSuccess(res, await restaurantService.updateRestaurantInfo(req.body));
  } catch (err) {
    next(err);
  }
}
