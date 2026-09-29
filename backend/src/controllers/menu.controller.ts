import { Request, Response, NextFunction } from "express";
import * as menuService from "../services/menu.service";
import { sendSuccess } from "../utils/response";
import { localize, localizeMany } from "../utils/i18n";

export async function getMenuHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await menuService.getAllAvailableMenuItems();
    const localized = items.map((item) => {
      const plain = item.toJSON() as Record<string, unknown>;
      // categoryId is populated (a full MenuCategory doc), so pull it out
      // and localize it separately under a clean "category" key.
      const populatedCategory = plain.categoryId;
      delete plain.categoryId;
      return {
        ...localize(plain, ["name", "description"], req.lang),
        category: localize(populatedCategory, ["name"], req.lang),
      };
    });
    sendSuccess(res, localized);
  } catch (err) {
    next(err);
  }
}

export async function getCategoriesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const categories = await menuService.getAllCategories();
    sendSuccess(res, localizeMany(categories, ["name"], req.lang));
  } catch (err) {
    next(err);
  }
}

export async function getCategoryBySlugHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { category, items } = await menuService.getCategoryWithItems(req.params.slug);
    const localized = {
      ...localize(category, ["name"], req.lang),
      items: localizeMany(items, ["name", "description"], req.lang),
    };
    sendSuccess(res, localized);
  } catch (err) {
    next(err);
  }
}

// ---- Admin ----

export async function createMenuItemHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const item = await menuService.createMenuItem(req.body);
    sendSuccess(res, item, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateMenuItemHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const item = await menuService.updateMenuItem(req.params.id, req.body);
    sendSuccess(res, item);
  } catch (err) {
    next(err);
  }
}

export async function deleteMenuItemHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await menuService.deleteMenuItem(req.params.id);
    sendSuccess(res, { id: req.params.id });
  } catch (err) {
    next(err);
  }
}

export async function createMenuCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const category = await menuService.createMenuCategory(req.body);
    sendSuccess(res, category, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateMenuCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const category = await menuService.updateMenuCategory(req.params.id, req.body);
    sendSuccess(res, category);
  } catch (err) {
    next(err);
  }
}

export async function deleteMenuCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await menuService.deleteMenuCategory(req.params.id);
    sendSuccess(res, { id: req.params.id });
  } catch (err) {
    next(err);
  }
}

export async function listMenuItemsAdminHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId : undefined;
    sendSuccess(res, await menuService.getAllMenuItemsAdmin(categoryId));
  } catch (err) {
    next(err);
  }
}

export async function listCategoriesAdminHandler(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    sendSuccess(res, await menuService.getAllCategoriesAdmin());
  } catch (err) {
    next(err);
  }
}
