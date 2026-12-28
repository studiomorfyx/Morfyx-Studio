import { connect } from "mongoose";
import { User } from "../models/User";
import { env } from "../config/env";

async function seedAdminUser() {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
        console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running this seed");
        process.exit(1);
    }

    try {
        await connect(env.mongodbUri);
        console.log("Connected to MongoDB");

        // Check if the admin email already exists, even if it was created with a different role.
        const existingAdmin = await User.findOne({ email: adminEmail });
        if (existingAdmin) {
            existingAdmin.role = "admin";
            existingAdmin.password = adminPassword;
            await existingAdmin.save();
            console.log("✅ Admin user already exists");
            console.log(`   Email: ${existingAdmin.email}`);
            process.exit(0);
        }

        // Create new admin user
        // Password will be hashed automatically by User model pre-save middleware
        const admin = await User.create({
            email: adminEmail,
            password: adminPassword,
            name: "Morfyx Admin",
            role: "admin",
        });

        console.log("✅ Admin user created successfully!");
        console.log(`   Email: ${admin.email}`);
        console.log(`   Role: ${admin.role}`);
        process.exit(0);
    } catch (error) {
        console.error("❌ Error seeding admin user:", error);
        process.exit(1);
    }
}

seedAdminUser();
