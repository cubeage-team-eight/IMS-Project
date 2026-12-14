
import batchService from "../../services/hr/batch.service.js";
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
      targetType: "Batch",
      targetId: targetId || null,
      targetName: targetName || "Batch",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Create Batch
export const createBatch = async (req, res, next) => {
  try {
    const batch = await batchService.createBatch(req.body);

    await logActivity({
      req,
      action: "CREATE_BATCH",
      targetId: batch.id,
      targetName: batch.name || batch.batchName || "Batch",
      description: "Created a new batch",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Batch created successfully",
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Batches
export const getAllBatches = async (req, res, next) => {
  try {
    const batches = await batchService.getAllBatches();

    return res.status(200).json({
      success: true,
      message: "Batches fetched successfully",
      data: batches,
    });
  } catch (error) {
    next(error);
  }
};

// Get Batch By ID
export const getBatchById = async (req, res, next) => {
  try {
    const batch = await batchService.getBatchById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Batch fetched successfully",
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

// Update Batch
export const updateBatch = async (req, res, next) => {
  try {
    const batch = await batchService.updateBatch(
      req.params.id,
      req.body
    );

    await logActivity({
      req,
      action: "UPDATE_BATCH",
      targetId: batch.id || req.params.id,
      targetName: batch.name || batch.batchName || "Batch",
      description: "Updated batch details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Batch updated successfully",
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Batch
export const deleteBatch = async (req, res, next) => {
  try {
    await batchService.deleteBatch(req.params.id);

    await logActivity({
      req,
      action: "DELETE_BATCH",
      targetId: req.params.id,
      targetName: "Batch",
      description: "Deleted a batch",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Batch deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Assign Student To Batch
export const assignStudent = async (req, res, next) => {
  try {
    const { batchId, studentId } = req.body;

    const result = await batchService.assignStudent(
      batchId,
      studentId
    );

    await logActivity({
      req,
      action: "ASSIGN_STUDENT_TO_BATCH",
      targetId: batchId,
      targetName: "Batch",
      description: "Assigned a student to a batch",
      type: "update",
    });

    return res.status(201).json({
      success: true,
      message: "Student assigned to batch successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


 
// Get Students Not Assigned To Any Batch
export const getUnassignedStudents = async (req, res, next) => {
  try {
    const students = await batchService.getUnassignedStudents();

    return res.status(200).json({
      success: true,
      message: "Unassigned students fetched successfully",
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

// Bulk Assign Students To Batch
export const assignStudentsToBatch = async (req, res, next) => {
  try {
    const { studentIds } = req.body;
    const { batchId } = req.params;

    const result = await batchService.assignStudentsToBatch(
      batchId,
      studentIds
    );

    await logActivity({
      req,
      action: "BULK_ASSIGN_STUDENTS_TO_BATCH",
      targetId: batchId,
      targetName: "Batch",
      description: `Assigned ${result.assignedCount} students to batch`,
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: `${result.assignedCount} students assigned successfully`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
