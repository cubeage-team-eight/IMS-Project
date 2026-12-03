
import express from "express";

import dailyReportController from "../../controllers/mentor/dailyReport.controller.js";
import studentController from "../../controllers/mentor/student.controller.js";
import taskController from "../../controllers/mentor/task.controller.js";
import leaveController from "../../controllers/mentor/leave.controller.js";
import evaluationController from "../../controllers/mentor/evaluation.controller.js";
import validationMiddleware from "../../middleware/validation.middleware.js";
import {
  createEvaluationValidation,
  submitEvaluationFeedbackValidation,
} from "../../validations/evaluation.validation.js";
import certificateController from "../../controllers/mentor/certificate.controller.js";
import { getMyProjects } from "../../controllers/mentor/mentorproject.controller.js";
import authMiddleware from "../../middleware/auth.middleware.js";

const router = express.Router();

// Mentor - Projects
router.get("/projects", authMiddleware, getMyProjects);

// Mentor - Student
router.get("/students", authMiddleware, studentController.getMyStudents);
router.get("/students/:studentId", authMiddleware, studentController.getStudentById);

// Mentor - Task
router.post("/tasks", authMiddleware, taskController.createTask);
router.get("/tasks", authMiddleware, taskController.getMyAssignedTasks);
router.get("/tasks/:taskId", authMiddleware, taskController.getTaskById);
router.put("/tasks/:taskId/review", authMiddleware, taskController.reviewTask);

// Mentor - Leave
router.get("/leaves", authMiddleware, leaveController.getLeavesOfMyStudents);
router.get("/leaves/:leaveId", authMiddleware, leaveController.getLeaveById);
router.put("/leaves/:leaveId/review", authMiddleware, leaveController.reviewLeave);

// Mentor - Evaluation
router.post(
  "/evaluations",
  authMiddleware,
  validationMiddleware(createEvaluationValidation),
  evaluationController.createEvaluation
);
router.get("/evaluations", authMiddleware, evaluationController.getMyEvaluations);
router.get("/evaluations/:evaluationId", authMiddleware, evaluationController.getEvaluationById);
router.put(
  "/evaluations/:evaluationId/feedback",
  authMiddleware,
  validationMiddleware(submitEvaluationFeedbackValidation),
  evaluationController.submitEvaluationFeedback
);
router.get("/students/:studentId/evaluations", authMiddleware, evaluationController.getStudentEvaluations);

// Mentor - Certificate
router.post("/certificates", authMiddleware, certificateController.issueCertificate);
router.get("/certificates", authMiddleware, certificateController.getMyCertificates);
router.get("/certificates/:certificateId", authMiddleware, certificateController.getCertificateById);

// Mentor - Daily Reports
router.get("/daily-reports", authMiddleware, dailyReportController.getDailyReports);
router.put("/daily-reports/:reportId/review", authMiddleware, dailyReportController.reviewReport);

export default router;
