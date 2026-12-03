
import internshipService from "../../services/hr/internship.service.js";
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
      targetType: "Internship",
      targetId: targetId || null,
      targetName: targetName || "Internship",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Create Internship
export const createInternship = async (req, res, next) => {
  try {
    const internship = await internshipService.createInternship(req.body);

    await logActivity({
      req,
      action: "CREATE_INTERNSHIP",
      targetId: internship.id,
      targetName: internship.title || internship.name || "Internship",
      description: "Created a new internship",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Internship created successfully",
      data: internship,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Internships
export const getAllInternships = async (req, res, next) => {
  try {
    const internships = await internshipService.getAllInternships();

    return res.status(200).json({
      success: true,
      message: "Internships fetched successfully",
      data: internships,
    });
  } catch (error) {
    next(error);
  }
};

// Get Internship By ID
export const getInternshipById = async (req, res, next) => {
  try {
    const internship = await internshipService.getInternshipById(
      req.params.id
    );

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Internship fetched successfully",
      data: internship,
    });
  } catch (error) {
    next(error);
  }
};

// Update Internship
export const updateInternship = async (req, res, next) => {
  try {
    const internship = await internshipService.updateInternship(
      req.params.id,
      req.body
    );

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
      });
    }

    await logActivity({
      req,
      action: "UPDATE_INTERNSHIP",
      targetId: internship.id || req.params.id,
      targetName: internship.title || internship.name || "Internship",
      description: "Updated internship details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Internship updated successfully",
      data: internship,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Internship
export const deleteInternship = async (req, res, next) => {
  try {
    const internship = await internshipService.deleteInternship(
      req.params.id
    );

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
      });
    }

    await logActivity({
      req,
      action: "DELETE_INTERNSHIP",
      targetId: req.params.id,
      targetName:
        internship.title || internship.name || "Internship",
      description: "Deleted an internship",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Internship deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
