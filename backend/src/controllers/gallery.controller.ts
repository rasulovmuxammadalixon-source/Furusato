import { Request, Response, NextFunction } from "express";
import * as galleryService from "../services/gallery.service";
import { sendSuccess } from "../utils/response";
import { localizeMany } from "../utils/i18n";

export async function getGalleryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await galleryService.getPublishedGalleryItems();
    sendSuccess(res, localizeMany(items, ["title"], req.lang));
  } catch (err) {
    next(err);
  }
}

export async function createGalleryItemHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const item = await galleryService.createGalleryItem(req.body);
    sendSuccess(res, item, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateGalleryItemHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const item = await galleryService.updateGalleryItem(req.params.id, req.body);
    sendSuccess(res, item);
  } catch (err) {
    next(err);
  }
}

export async function deleteGalleryItemHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await galleryService.deleteGalleryItem(req.params.id);
    sendSuccess(res, { id: req.params.id });
  } catch (err) {
    next(err);
  }
}

export async function listGalleryAdminHandler(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    sendSuccess(res, await galleryService.getAllGalleryItemsAdmin());
  } catch (err) {
    next(err);
  }
}
