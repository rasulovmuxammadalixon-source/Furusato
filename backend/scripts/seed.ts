import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../src/models/User.model";
import { MenuCategory } from "../src/models/MenuCategory.model";
import { MenuItem } from "../src/models/MenuItem.model";
import { GalleryItem } from "../src/models/GalleryItem.model";
import { RestaurantInfo } from "../src/models/RestaurantInfo.model";
import { Role } from "../src/types";
import seedData from "./seed-data.json";

// Usage:
//   npm run seed                    first-time setup; refuses to touch a database that already has content
//   npm run seed -- --admin-only    only create / update the admin user (safe on a live database)
//   npm run seed -- --force         wipe menu, gallery and restaurant info, then re-seed them
const args = new Set(process.argv.slice(2));
const force = args.has("--force");
const adminOnly = args.has("--admin-only");

async function seedAdmin(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment before seeding");
  }
  if (adminPassword.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await User.findOneAndUpdate(
    { email: adminEmail.toLowerCase() },
    {
      email: adminEmail.toLowerCase(),
      passwordHash,
      name: "FURUSATO Admin",
      role: Role.ADMIN,
    },
    { upsert: true, new: true }
  );
  console.log(`Admin user ready: ${adminEmail}`);
}

async function main(): Promise<void> {
  const mongodbUri = process.env.MONGODB_URI;
  if (!mongodbUri) {
    throw new Error("MONGODB_URI must be set in the environment before seeding");
  }

  await mongoose.connect(mongodbUri);
  console.log(`Connected to database "${mongoose.connection.name}"`);

  if (adminOnly) {
    await seedAdmin();
    return;
  }

  if (!force) {
    const [categories, items, gallery, restaurant] = await Promise.all([
      MenuCategory.countDocuments(),
      MenuItem.countDocuments(),
      GalleryItem.countDocuments(),
      RestaurantInfo.countDocuments(),
    ]);
    if (categories + items + gallery + restaurant > 0) {
      console.error(
        `\nDatabase "${mongoose.connection.name}" already contains data ` +
          `(${categories} categories, ${items} dishes, ${gallery} gallery items, ${restaurant} restaurant records).\n` +
          "Nothing was changed. Use a fresh database name in MONGODB_URI, or pass --force to replace this data,\n" +
          "or --admin-only to just create the admin user."
      );
      process.exitCode = 1;
      return;
    }
  }

  await seedAdmin();

  // --- Categories ---
  await MenuCategory.deleteMany({});
  const categoryIds: Record<string, mongoose.Types.ObjectId> = {};
  for (const cat of seedData.categories) {
    const doc = await MenuCategory.create(cat);
    categoryIds[cat.slug] = doc._id as mongoose.Types.ObjectId;
  }
  console.log(`Seeded ${seedData.categories.length} categories`);

  // --- Dishes ---
  await MenuItem.deleteMany({});
  for (const dish of seedData.items) {
    const { categorySlug, ...data } = dish;
    const categoryId = categoryIds[categorySlug];
    if (!categoryId) throw new Error(`Unknown category "${categorySlug}" in seed data`);
    await MenuItem.create({ ...data, categoryId });
  }
  console.log(`Seeded ${seedData.items.length} dishes`);

  // --- Restaurant info ---
  await RestaurantInfo.deleteMany({});
  await RestaurantInfo.create(seedData.restaurant);
  console.log("Seeded restaurant info");

  // --- Gallery ---
  await GalleryItem.deleteMany({});
  await GalleryItem.create(seedData.gallery);
  console.log(`Seeded ${seedData.gallery.length} gallery items`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
