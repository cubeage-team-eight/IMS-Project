
import "dotenv/config";

import app from "./app.js";
import { connectDB, sequelize } from "./config/database.js";
import seedRoles from "./seeders/role.seeder.js";
import seedAdmin from "./seeders/admin.seeder.js";

import "./models/index.js";
import { startAttendanceSheetsSync } from "./services/attendanceSheetsSync.service.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    await sequelize.authenticate();

    console.log("Database connection verified");

    // Seed application roles
    await seedRoles();

    // Create or verify the single shared Super Admin account
    await seedAdmin();

    // Start attendance Google Sheets synchronization
    startAttendanceSheetsSync();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
