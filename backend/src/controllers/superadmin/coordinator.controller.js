
import coordinatorService from "../../services/superadmin/coordinator.service.js";
import { AuditLog } from "../../models/index.js";

// Save activity log without interrupting the original operation
const logActivity = async ({
  req,
  action,
  targetId,
  targetName,
  description,
  type,
}) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action,
      targetType: "Coordinator",
      targetId: targetId || null,
      targetName: targetName || "College Coordinator",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Create a College Coordinator
export const createCoordinator = async (req, res) => {
  try {
    const coordinator = await coordinatorService.createCoordinator(req.body);

    await logActivity({
      req,
      action: "CREATE_COORDINATOR",
      targetId: coordinator.id,
      targetName:
        coordinator.name ||
        coordinator.fullName ||
        coordinator.email ||
        "College Coordinator",
      description: "Created a new college coordinator",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "College Coordinator created successfully",
      data: coordinator,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all coordinators
export const getAllCoordinators = async (req, res) => {
  try {
    const coordinators = await coordinatorService.getAllCoordinators();

    return res.status(200).json({
      success: true,
      count: coordinators.length,
      data: coordinators,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get coordinator by ID
export const getCoordinatorById = async (req, res) => {
  try {
    const coordinator = await coordinatorService.getCoordinatorById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: coordinator,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Update coordinator
export const updateCoordinator = async (req, res) => {
  try {
    const coordinator = await coordinatorService.updateCoordinator(
      req.params.id,
      req.body
    );

    await logActivity({
      req,
      action: "UPDATE_COORDINATOR",
      targetId: coordinator.id || req.params.id,
      targetName:
        coordinator.name ||
        coordinator.fullName ||
        coordinator.email ||
        "College Coordinator",
      description: "Updated college coordinator details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Coordinator updated successfully",
      data: coordinator,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
