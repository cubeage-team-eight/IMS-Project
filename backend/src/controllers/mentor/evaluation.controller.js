
import evaluationService from "../../services/mentor/evaluation.service.js";
import { AuditLog, Student } from "../../models/index.js";

const logActivity = async (req, evaluation) => {
  try {
    const student = await Student.findByPk(evaluation.studentId, {
      attributes: ["firstName", "lastName"],
    });

    const studentName = student
      ? `${student.firstName || ""} ${student.lastName || ""}`.trim()
      : "Student";

    await AuditLog.create({
      userId: req.user?.id || null,
      action: "SUBMIT_FINAL_EVALUATION",
      targetType: "PerformanceEvaluation",
      targetId: evaluation.id,
      targetName: studentName,
      description: `Submitted final evaluation and feedback for ${studentName}`,
      type: "UPDATE",
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Create a new evaluation for a student
const createEvaluation = async (req, res) => {
  try {
    const evaluation = await evaluationService.createEvaluation(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      data: evaluation,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all evaluations created by the logged-in mentor
const getMyEvaluations = async (req, res) => {
  try {
    const evaluations = await evaluationService.getMyEvaluations(req.user.id);

    return res.status(200).json({
      success: true,
      count: evaluations.length,
      data: evaluations,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get a single evaluation by ID
const getEvaluationById = async (req, res) => {
  try {
    const { evaluationId } = req.params;

    const evaluation = await evaluationService.getEvaluationById(
      req.user.id,
      evaluationId
    );

    return res.status(200).json({
      success: true,
      data: evaluation,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all evaluations for a specific student
const getStudentEvaluations = async (req, res) => {
  try {
    const { studentId } = req.params;

    const evaluations = await evaluationService.getStudentEvaluations(
      req.user.id,
      studentId
    );

    return res.status(200).json({
      success: true,
      count: evaluations.length,
      data: evaluations,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Submit final feedback for an existing evaluation
const submitEvaluationFeedback = async (req, res) => {
  try {
    const { evaluationId } = req.params;

    const evaluation = await evaluationService.submitEvaluationFeedback(
      req.user.id,
      evaluationId,
      req.body
    );

    await logActivity(req, evaluation);

    return res.status(200).json({
      success: true,
      message: "Final feedback submitted successfully",
      data: evaluation,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export default {
  createEvaluation,
  getMyEvaluations,
  getEvaluationById,
  getStudentEvaluations,
  submitEvaluationFeedback,
};
