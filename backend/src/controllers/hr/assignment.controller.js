
import assignmentService from "../../services/hr/assignment.service.js";
import { AuditLog } from "../../models/index.js";

// Save activity log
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
      targetType: "Assignment",
      targetId: targetId || null,
      targetName: targetName || "Assignment",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Create Assignment
export const createAssignment = async (req, res, next) => {
  try {
    const assignment = await assignmentService.createAssignment(req.body);

    await logActivity({
      req,
      action: "CREATE_ASSIGNMENT",
      targetId: assignment.id,
      targetName: assignment.title || assignment.name || "Assignment",
      description: "Created a new assignment",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Assignment created successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Assignments
export const getAllAssignments = async (req, res, next) => {
  try {
    const assignments = await assignmentService.getAllAssignments();

    return res.status(200).json({
      success: true,
      message: "Assignments fetched successfully",
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
};

// Get Assignment By ID
export const getAssignmentById = async (req, res, next) => {
  try {
    const assignment = await assignmentService.getAssignmentById(
      req.params.id
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

// Update Assignment
export const updateAssignment = async (req, res, next) => {
  try {
    const assignment = await assignmentService.updateAssignment(
      req.params.id,
      req.body
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    await logActivity({
      req,
      action: "UPDATE_ASSIGNMENT",
      targetId: assignment.id || req.params.id,
      targetName: assignment.title || assignment.name || "Assignment",
      description: "Updated assignment details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Assignment updated successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Assignment
export const deleteAssignment = async (req, res, next) => {
  try {
    const assignment = await assignmentService.deleteAssignment(
      req.params.id
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    await logActivity({
      req,
      action: "DELETE_ASSIGNMENT",
      targetId: req.params.id,
      targetName:
        assignment.title || assignment.name || "Assignment",
      description: "Deleted an assignment",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Assignment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
