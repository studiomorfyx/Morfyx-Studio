import { connectDb } from "../config/db";
import { User } from "../models/User";
import { Category } from "../models/Category";

const categories = [
  "Naruto",
  "One Piece",
  "Tokyo Ghoul",
  "Demon Slayer",
  "Dragon Ball",
  "Attack on Titan"
];

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminEmail || !adminPassword) {
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running this seed");
}

const seed = async () => {
  await connectDb();

  await Category.deleteMany({});
  await User.deleteMany({});

  await Category.insertMany(categories.map((name) => ({ name, slug: name.toLowerCase().replace(/\s+/g, "-") })));

  await User.create({
    name: "Admin",
    email: adminEmail,
    password: adminPassword,
    role: "admin"
  });

  console.log("Seed completed");
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
