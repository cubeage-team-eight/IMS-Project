import bcrypt from "bcrypt";
import { User, Role } from "../models/index.js";

const seedAdmin = async () => {
  try {
    const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SUPER_ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be configured in backend .env"
      );
    }

    const superAdminRole = await Role.findOne({
      where: { name: "SUPER_ADMIN" },
    });

    if (!superAdminRole) {
      throw new Error("SUPER_ADMIN role not found. Seed roles first.");
    }

    const admins = await User.findAll({
      where: { roleId: superAdminRole.id },
    });

    if (admins.length > 1) {
      throw new Error(
        "Multiple Super Admin accounts found. Resolve duplicates before proceeding."
      );
    }

    const existingAdmin = admins[0];

    const emailOwner = await User.findOne({
      where: { email },
    });

    if (emailOwner && emailOwner.id !== existingAdmin?.id) {
      throw new Error(
        "Configured Super Admin email is already used by another account."
      );
    }

    if (existingAdmin) {
      const passwordMatches = await bcrypt.compare(
        password,
        existingAdmin.password
      );

      const updates = {};

      if (existingAdmin.email !== email) updates.email = email;
      if (existingAdmin.name !== "Super Admin") {
        updates.name = "Super Admin";
      }
      if (!passwordMatches) {
        updates.password = await bcrypt.hash(password, 10);
      }

      if (Object.keys(updates).length > 0) {
        await existingAdmin.update(updates);
      }

      console.log("Super Admin account verified successfully.");
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);

      await User.create({
        name: "Super Admin",
        email,
        password: hashedPassword,
        roleId: superAdminRole.id,
        isActive: true,
      });

      console.log("Shared Super Admin account created successfully.");
    }
  } catch (error) {
    console.error("Super Admin seeding failed:", error.message);
    throw error;
  }
};

export default seedAdmin;