
import express from "express";

import authMiddleware from "../../middleware/auth.middleware.js";
import roleMiddleware from "../../middleware/role.middleware.js";
import validationMiddleware from "../../middleware/validation.middleware.js";

import {
  createStudentValidation,
  updateStudentValidation,
} from "../../validations/student.validation.js";

import {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  approveStudent,
} from "../../controllers/hr/student.controller.js";

import {
  createCollege,
  getAllColleges,
  getCollegeById,
  updateCollege,
  deleteCollege,
} from "../../controllers/hr/college.controller.js";
import {
  createCollegeCoordinatorInvitationHandler,
} from "../../controllers/hr/collegeCoordinatorInvitation.controller.js";
import {
  createCollegeCoordinatorInvitations,
} from "../../services/collegeCoordinatorInvitation.service.js";
import {
  createCollegeCoordinatorInvitationBodyValidation,
  createCollegeCoordinatorInvitationParamsValidation,
} from "../../validations/collegeCoordinatorInvitation.validation.js";

import {
  createBatch,
  getAllBatches,
  getBatchById,
  updateBatch,
  deleteBatch,
  assignStudent,
  getUnassignedStudents,
  assignStudentsToBatch,
} from "../../controllers/hr/batch.controller.js";

import {
  createInternship,
  getAllInternships,
  getInternshipById,
  updateInternship,
  deleteInternship,
} from "../../controllers/hr/internship.controller.js";

import {
  createAssignment,
  getAllAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
} from "../../controllers/hr/assignment.controller.js";

import {
  createMentor,
  getAllMentors,
  getMentorById,
  updateMentor,
  deleteMentor,
  assignStudentToMentor,
} from "../../controllers/hr/mentor.controller.js";

import * as documentController from "../../controllers/hr/document.controller.js";

import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  permanentlyDeleteProject,
  assignToProject,
  unassignFromProject,
} from "../../controllers/hr/project.controller.js";

import {
  createProjectValidation,
  updateProjectValidation,
  assignProjectValidation,
} from "../../validations/project.validation.js";

import certificateController from "../../controllers/hr/certificate.controller.js";
import * as reportsController from "../../controllers/hr/reports.controller.js";
import {
  createHoliday,
  getAllHolidays,
  getHolidayById,
  updateHoliday,
  deleteHoliday,
} from "../../controllers/hr/holiday.controller.js";
import { getMonthlyAttendanceRegister } from "../../controllers/hr/attendanceRegister.controller.js";
import { getBatchAttendanceSheetLinksController } from "../../controllers/hr/attendanceSheets.controller.js";
import upload from "../../config/multer.js";

const router = express.Router();

// HR/Admin authentication and authorization
router.use(authMiddleware);
router.use(roleMiddleware("HR_ADMIN", "SUPER_ADMIN"));

router.param("collegeId", (req, res, next, collegeId) => {
  const { error } = createCollegeCoordinatorInvitationParamsValidation.validate(
    { collegeId },
    { abortEarly: false, stripUnknown: false }
  );

  if (error) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.details.map((detail) => detail.message),
    });
  }

  return next();
});

// =========================
// COLLEGE ROUTES
// =========================

router.post("/colleges", createCollege);
router.post(
  "/colleges/:collegeId/coordinator-invitations",
  validationMiddleware(
    createCollegeCoordinatorInvitationBodyValidation.prefs({
      stripUnknown: false,
    })
  ),
  createCollegeCoordinatorInvitationHandler(
    createCollegeCoordinatorInvitations
  )
);
router.get("/colleges", getAllColleges);
router.get("/colleges/:id", getCollegeById);
router.put("/colleges/:id", updateCollege);
router.delete("/colleges/:id", deleteCollege);

// =========================
// BATCH ROUTES
// =========================

router.post("/batches", createBatch);
router.get("/batches", getAllBatches);

// Static route must come before /batches/:id
router.get("/batches/unassigned-students", getUnassignedStudents);

router.get("/batches/:id", getBatchById);
router.put("/batches/:id", updateBatch);
router.delete("/batches/:id", deleteBatch);
router.post("/batches/assign-student", assignStudent);

router.post(
  "/batches/:batchId/assign-students",
  assignStudentsToBatch
);

// =========================
// STUDENT ROUTES
// =========================

router.post(
  "/students",
  validationMiddleware(createStudentValidation),
  createStudent
);

router.get("/students", getAllStudents);
router.get("/students/:id", getStudentById);
router.patch("/students/:id/approve", approveStudent);

// =========================
// INTERNSHIP MANAGEMENT
// =========================

router.post("/internships", createInternship);
router.get("/internships", getAllInternships);
router.get("/internships/:id", getInternshipById);
router.put("/internships/:id", updateInternship);
router.delete("/internships/:id", deleteInternship);

// =========================
// ASSIGNMENT MANAGEMENT
// =========================

router.post("/assignments", createAssignment);
router.get("/assignments", getAllAssignments);
router.get("/assignments/:id", getAssignmentById);
router.put("/assignments/:id", updateAssignment);
router.delete("/assignments/:id", deleteAssignment);

// =========================
// MENTOR ROUTES
// =========================

router.post("/mentors", createMentor);
router.get("/mentors", getAllMentors);
router.get("/mentors/:id", getMentorById);
router.put("/mentors/:id", updateMentor);
router.delete("/mentors/:id", deleteMentor);

router.put(
  "/students/:id",
  validationMiddleware(updateStudentValidation),
  updateStudent
);

router.delete("/students/:id", deleteStudent);
router.post("/mentors/assign-student", assignStudentToMentor);

// =========================
// CERTIFICATE ROUTES
// =========================

router.get("/certificates", certificateController.getAllCertificates);

router.get(
  "/certificates/:certificateId/download",
  certificateController.downloadCertificate
);

router.post(
  "/certificates/upload",
  upload.single("certificateFile"),
  certificateController.uploadCertificate
);

router.delete(
  "/certificates/:certificateId",
  certificateController.deleteCertificate
);

// =========================
// PROJECT ROUTES
// =========================

router.post(
  "/projects/assign",
  validationMiddleware(assignProjectValidation),
  assignToProject
);

router.post(
  "/projects/unassign",
  validationMiddleware(assignProjectValidation),
  unassignFromProject
);

router.post(
  "/projects",
  validationMiddleware(createProjectValidation),
  createProject
);

router.get("/projects", getAllProjects);
router.get("/projects/:id", getProjectById);
router.put(
  "/projects/:id",
  validationMiddleware(updateProjectValidation),
  updateProject
);
router.delete("/projects/:id", deleteProject);
router.delete("/projects/:id/permanent", permanentlyDeleteProject);

router.get("/documents/stats", documentController.getDocumentStats);
router.get("/documents", documentController.getDocuments);

router.patch(
  "/documents/:id/review",
  documentController.reviewStudentDocument
);

// =========================
// HR REPORTS ROUTES
// =========================

router.get(
  "/reports/attendance/:format",
  reportsController.downloadAttendanceReport
);

router.get(
  "/reports/student/:format",
  reportsController.downloadStudentReport
);

router.get(
  "/reports/mentor/:format",
  reportsController.downloadMentorReport
);

router.get(
  "/reports/college/:format",
  reportsController.downloadCollegeReport
);

router.get(
  "/reports/leave/:format",
  reportsController.downloadLeaveReport
);

router.get(
  "/reports/performance/:format",
  reportsController.downloadPerformanceReport
);

router.get(
  "/reports/certificate/:format",
  reportsController.downloadCertificateReport
);

// =========================
// HR-ONLY FEEDBACK REPORTS
// =========================

router.get(
  "/reports/mentor-feedback/:format",
  roleMiddleware("HR_ADMIN"),
  reportsController.downloadMentorFeedbackReport
);

router.get(
  "/reports/company-feedback/:format",
  roleMiddleware("HR_ADMIN"),
  reportsController.downloadCompanyFeedbackReport
);

// =========================
// HOLIDAY MANAGEMENT ROUTES
// =========================

router.post("/holidays", createHoliday);
router.get("/holidays", getAllHolidays);
router.get("/attendance-register", getMonthlyAttendanceRegister);
router.get("/batches/:batchId/attendance-sheets", getBatchAttendanceSheetLinksController);
router.get("/holidays/:id", getHolidayById);
router.put("/holidays/:id", updateHoliday);
router.delete("/holidays/:id", deleteHoliday);

export default router;



