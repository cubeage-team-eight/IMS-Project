import express from "express";

import studentController from "../../controllers/coordinator/student.controller.js";
import attendanceController from "../../controllers/coordinator/collegeAttendance.controller.js";
import studentUploadController from "../../controllers/coordinator/studentUpload.controller.js";
import uploadSpreadsheet from "../../config/uploadSpreadsheet.js";

import authMiddleware from "../../middleware/auth.middleware.js";
import roleMiddleware from "../../middleware/role.middleware.js";

import * as reportsController from "../../controllers/coordinator/reports.controller.js";
import certificateController from "../../controllers/coordinator/certificate.controller.js";

const router = express.Router();



router.post(
  "/students/bulk-upload",
  authMiddleware,
  uploadSpreadsheet.single("studentFile"),
  studentUploadController.bulkUploadStudents
);
// Coordinator - Student
router.get("/students", authMiddleware, studentController.getMyCollegeStudents);
router.get("/students/:studentId", authMiddleware, studentController.getStudentById);

// Coordinator - Attendance
router.get("/attendance", authMiddleware, attendanceController.getCollegeAttendance);

// Coordinator - Certificates
router.get(
  "/certificates",
  authMiddleware,
  roleMiddleware("COLLEGE_COORDINATOR"),
  certificateController.getCollegeCertificates
);

router.get(
  "/certificates/:certificateId/download",
  authMiddleware,
  roleMiddleware("COLLEGE_COORDINATOR"),
  certificateController.downloadCollegeCertificate
);

// =========================
// COORDINATOR REPORTS
// =========================

router.get(
  "/reports/attendance/:format",
  authMiddleware,
  roleMiddleware("COLLEGE_COORDINATOR"),
  reportsController.downloadCoordinatorAttendanceReport
);

router.get(
  "/reports/student-progress/:format",
  authMiddleware,
  roleMiddleware("COLLEGE_COORDINATOR"),
  reportsController.downloadCoordinatorStudentProgressReport
);

router.get(
  "/reports/internship-completion/:format",
  authMiddleware,
  roleMiddleware("COLLEGE_COORDINATOR"),
  reportsController.downloadCoordinatorInternshipCompletionReport
);

router.get(
  "/reports/college-summary/:format",
  authMiddleware,
  roleMiddleware("COLLEGE_COORDINATOR"),
  reportsController.downloadCoordinatorCollegeSummaryReport
);

export default router;