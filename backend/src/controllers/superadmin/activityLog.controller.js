import { AuditLog, User } from "../../models/index.js";

// =========================
// GET ALL ACTIVITY LOGS
// =========================
export const getAllActivityLogs = async (req, res) => {
  try {
    const activities = await AuditLog.findAll({
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email"],
          required: false,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    console.error("Activity Log Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch activity logs",
    });
  }
};