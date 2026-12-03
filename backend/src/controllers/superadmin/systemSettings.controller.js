
import {
  getSettings,
  updateSettings,
} from "../../services/superadmin/systemSettings.service.js";
import { AuditLog } from "../../models/index.js";

// Save activity log without interrupting the settings operation
const logActivity = async ({ req, description }) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action: "UPDATE_SYSTEM_SETTINGS",
      targetType: "System Settings",
      targetId: null,
      targetName: "System Settings",
      description,
      type: "update",
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

export const get = async (req, res) => {
  try {
    const settings = await getSettings();

    return res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const update = async (req, res) => {
  try {
    const settings = await updateSettings(req.body);

    await logActivity({
      req,
      description: "Updated system settings",
    });

    return res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      data: settings,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
