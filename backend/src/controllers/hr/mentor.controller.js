
import {
  createMentor as createMentorService,
  getAllMentors as getAllMentorsService,
  getMentorById as getMentorByIdService,
  updateMentor as updateMentorService,
  assignStudentToMentor as assignStudentToMentorService,
  deleteMentor as deleteMentorService,
} from "../../services/hr/mentor.service.js";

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
      targetType: "Mentor",
      targetId: targetId || null,
      targetName: targetName || "Mentor",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Create Mentor
export const createMentor = async (req, res) => {
  try {
    const mentor = await createMentorService(req.body);

    await logActivity({
      req,
      action: "CREATE_MENTOR",
      targetId: mentor.id,
      targetName: mentor.name || mentor.fullName || mentor.email || "Mentor",
      description: "Created a new mentor",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Mentor created successfully",
      data: mentor,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Mentors
export const getAllMentors = async (req, res) => {
  try {
    const mentors = await getAllMentorsService();

    return res.status(200).json({
      success: true,
      count: mentors.length,
      data: mentors,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Mentor By ID
export const getMentorById = async (req, res) => {
  try {
    const mentor = await getMentorByIdService(req.params.id);

    return res.status(200).json({
      success: true,
      data: mentor,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Mentor
export const updateMentor = async (req, res) => {
  try {
    const mentor = await updateMentorService(req.params.id, req.body);

    await logActivity({
      req,
      action: "UPDATE_MENTOR",
      targetId: mentor.id || req.params.id,
      targetName: mentor.name || mentor.fullName || mentor.email || "Mentor",
      description: "Updated mentor details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Mentor updated successfully",
      data: mentor,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Assign Student To Mentor
export const assignStudentToMentor = async (req, res) => {
  try {
    const { mentorId, studentId } = req.body;

    if (!mentorId || !studentId) {
      return res.status(400).json({
        success: false,
        message: "mentorId and studentId are required",
      });
    }

    const result = await assignStudentToMentorService(mentorId, studentId);

    await logActivity({
      req,
      action: "ASSIGN_STUDENT_TO_MENTOR",
      targetId: mentorId,
      targetName: "Mentor",
      description: "Assigned a student to a mentor",
      type: "update",
    });

    return res.status(201).json({
      success: true,
      message: "Student assigned to mentor successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Permanently delete mentor
export const deleteMentor = async (req, res) => {
  try {
    const result = await deleteMentorService(req.params.id);

    await logActivity({
      req,
      action: "DELETE_MENTOR",
      targetId: req.params.id,
      targetName: "Mentor",
      description: "Permanently deleted a mentor",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Mentor permanently deleted successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
