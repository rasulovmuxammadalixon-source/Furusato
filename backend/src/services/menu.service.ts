import { MenuItem } from "../models/MenuItem.model";
import { MenuCategory, IMenuCategory } from "../models/MenuCategory.model";
import { ApiError } from "../middleware/error.middleware";
import {
  CreateMenuItemInput,
  UpdateMenuItemInput,
  CreateMenuCategoryInput,
  UpdateMenuCategoryInput,
} from "../schemas/menu.schema";

export async function getAllAvailableMenuItems() {
  const items = await MenuItem.find({ isAvailable: true }).populate<{
    categoryId: IMenuCategory | null;
  }>("categoryId");

  // Order by the category's own sortOrder first (not by ObjectId), then by
  // the dish's sortOrder. Orphaned items (category missing) are skipped.
  return items
    .filter((item) => item.categoryId !== null)
    .sort(
      (a, b) =>
        (a.categoryId?.sortOrder ?? 0) - (b.categoryId?.sortOrder ?? 0) ||
        a.sortOrder - b.sortOrder
    );
}

export async function getAllCategories() {
  return MenuCategory.find().sort({ sortOrder: 1 });
}

export async function getCategoryWithItems(slug: string) {
  const category = await MenuCategory.findOne({ slug });

  if (!category) {
    throw new ApiError(404, `Category "${slug}" not found`, "NOT_FOUND");
  }

  const items = await MenuItem.find({
    categoryId: category._id,
    isAvailable: true,
  }).sort({ sortOrder: 1 });

  return { category, items };
}

// ---- Admin: menu items ----

export async function createMenuItem(input: CreateMenuItemInput) {
  const category = await MenuCategory.findById(input.categoryId);
  if (!category) {
    throw new ApiError(404, "Category not found", "NOT_FOUND");
  }
  return MenuItem.create(input);
}

export async function updateMenuItem(id: string, input: UpdateMenuItemInput) {
  if (input.categoryId) {
    const category = await MenuCategory.findById(input.categoryId);
    if (!category) {
      throw new ApiError(404, "Category not found", "NOT_FOUND");
    }
  }
  const updated = await MenuItem.findByIdAndUpdate(id, input, { new: true });
  if (!updated) {
    throw new ApiError(404, "Menu item not found", "NOT_FOUND");
  }
  return updated;
}

export async function deleteMenuItem(id: string) {
  const deleted = await MenuItem.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Menu item not found", "NOT_FOUND");
  }
  return deleted;
}

// ---- Admin: categories ----

export async function createMenuCategory(input: CreateMenuCategoryInput) {
  return MenuCategory.create(input);
}

export async function updateMenuCategory(id: string, input: UpdateMenuCategoryInput) {
  const updated = await MenuCategory.findByIdAndUpdate(id, input, { new: true });
  if (!updated) {
    throw new ApiError(404, "Category not found", "NOT_FOUND");
  }
  return updated;
}

export async function deleteMenuCategory(id: string) {
  const itemCount = await MenuItem.countDocuments({ categoryId: id });
  if (itemCount > 0) {
    throw new ApiError(
      409,
      "Cannot delete a category that still has menu items",
      "CATEGORY_NOT_EMPTY"
    );
  }
  const deleted = await MenuCategory.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Category not found", "NOT_FOUND");
  }
  return deleted;
}

// ---- Admin: raw lists (all translations, including unavailable items) ----

export async function getAllMenuItemsAdmin(categoryId?: string) {
  const filter = categoryId ? { categoryId } : {};
  return MenuItem.find(filter).sort({ sortOrder: 1, createdAt: 1 });
}

export async function getAllCategoriesAdmin() {
  return MenuCategory.find().sort({ sortOrder: 1 });
}
