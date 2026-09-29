import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { MenuCategory } from "../src/models/MenuCategory.model";
import { MenuItem } from "../src/models/MenuItem.model";
import seedData from "./seed-data.json";

async function main(): Promise<void> {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error("MONGODB_URI must be set in the environment");
  }

  await mongoose.connect(mongodbUri);

  console.log(`Connected to database "${mongoose.connection.name}"`);

  // ==========================================
  // CATEGORIES
  // ==========================================

  const categoryIds: Record<string, mongoose.Types.ObjectId> = {};

  for (const category of seedData.categories) {
    const saved = await MenuCategory.findOneAndUpdate(
      { slug: category.slug },
      {
        $set: {
          nameEn: category.nameEn,
          nameRu: category.nameRu,
          nameJa: category.nameJa,
          sortOrder: category.sortOrder,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    categoryIds[category.slug] = saved._id as mongoose.Types.ObjectId;
  }

  console.log(`Categories ready: ${seedData.categories.length}`);

  // ==========================================
  // DISHES
  // ==========================================

  let created = 0;
  let updated = 0;

  for (const dish of seedData.items) {
    const categoryId = categoryIds[dish.categorySlug];

    if (!categoryId) {
      throw new Error(
        `Category "${dish.categorySlug}" not found for dish "${dish.nameEn}"`
      );
    }

    const { categorySlug, ...data } = dish;

    const existing = await MenuItem.findOne({
      categoryId,
      nameEn: data.nameEn,
    });

    await MenuItem.findOneAndUpdate(
      {
        categoryId,
        nameEn: data.nameEn,
      },
      {
        $set: {
          ...data,
          categoryId,
          isAvailable: true,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    if (existing) {
      updated++;
    } else {
      created++;
    }
  }

  console.log(`Dishes created: ${created}`);
  console.log(`Dishes updated: ${updated}`);

  // ==========================================
  // FINISHED
  // ==========================================

  console.log("");
  console.log("==========================================");
  console.log("MENU SEED COMPLETED");
  console.log("==========================================");
  console.log("Gallery was NOT changed.");
  console.log("Admin was NOT changed.");
  console.log("Restaurant info was NOT changed.");
}

main()
  .catch((err) => {
    console.error("Menu seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });