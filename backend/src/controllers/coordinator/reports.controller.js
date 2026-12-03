
import reportExportService from "../../services/reports/report-export.service.js";

import {
  getCoordinatorAttendanceReport,
  getCoordinatorStudentProgressReport,
  getCoordinatorInternshipCompletionReport,
  getCoordinatorCollegeSummaryReport,
} from "../../services/reports/coordinator-reports.service.js";

const REPORT_CONFIG = {
  attendance: {
    title: "College Attendance Report",
    service: getCoordinatorAttendanceReport,
    columns: [
      { header: "Date", key: "date", width: 14 },
      { header: "Enrollment No.", key: "enrollmentNumber", width: 20 },
      { header: "Student Name", key: "studentName", width: 25 },
      { header: "Email", key: "email", width: 28 },
      { header: "Branch", key: "branch", width: 18 },
      { header: "Check In", key: "checkInTime", width: 20 },
      { header: "Check Out", key: "checkOutTime", width: 20 },
      { header: "Status", key: "status", width: 14 },
      { header: "Method", key: "attendanceMethod", width: 16 },
    ],
  },

  studentProgress: {
    title: "Student Progress Report",
    service: getCoordinatorStudentProgressReport,   
    columns: [
      { header: "Enrollment No.", key: "enrollmentNumber", width: 12 },
      { header: "Student Name", key: "studentName", width: 14 },
      { header: "Email", key: "email", width: 18 },
      { header: "Branch", key: "branch", width: 9 },
      { header: "Semester", key: "semester", width: 6 },
      { header: "Status", key: "status", width: 8 },
      { header: "Mentors", key: "mentorNames", width: 12 },
      { header: "Total Tasks", key: "totalTasks", width: 6 },
      { header: "Completed Tasks", key: "completedTasks", width: 7 },
      { header: "Pending Tasks", key: "pendingTasks", width: 6 },
      { header: "In Progress", key: "inProgressTasks", width: 6 },
      { header: "Submitted", key: "submittedTasks", width: 6 },
      { header: "Revision Required", key: "revisionRequiredTasks", width: 8 },
      { header: "Task Completion %", key: "taskCompletionPercentage", width: 8 },
      { header: "Attendance %", key: "attendancePercentage", width: 7 },
      { header: "Evaluations", key: "totalEvaluations", width: 6 },
      { header: "Final Evaluations", key: "finalEvaluations", width: 7 },
      { header: "Latest Rating", key: "latestOverallRating", width: 7 },
      { header: "Recommendation", key: "recommendation", width: 14 },
      { header: "Performance Summary", key: "performanceSummary", width: 35 },
      { header: "Technical Proficiency", key: "technicalProficiency", width: 35 },
    ],

  },

  internshipCompletion: {
    title: "Internship Completion Report",
    service: getCoordinatorInternshipCompletionReport,
    columns: [
      { header: "Internship", key: "internshipName", width: 25 },
      { header: "Company", key: "companyName", width: 25 },
      { header: "Batch", key: "batchName", width: 20 },
      { header: "Start Date", key: "startDate", width: 16 },
      { header: "End Date", key: "endDate", width: 16 },
      { header: "Internship Status", key: "internshipStatus", width: 18 },
      { header: "Total Students", key: "totalStudents", width: 15 },
      { header: "Completed Assignments", key: "completedAssignments", width: 21 },
      { header: "In Progress", key: "inProgressAssignments", width: 15 },
      { header: "Pending", key: "pendingAssignments", width: 13 },
      { header: "Assignment Completion %", key: "assignmentCompletionPercentage", width: 22 },
    ],
  },

  collegeSummary: {
    title: "College Summary Report",
    service: getCoordinatorCollegeSummaryReport,
    columns: [
      { header: "Metric", key: "metric", width: 35 },
      { header: "Value", key: "value", width: 30 },
    ],
  },
};

const downloadReport = async (req, res, reportType, format) => {
  try {
    const config = REPORT_CONFIG[reportType];

    if (!config) {
      return res.status(404).json({
        success: false,
        message: "Report type not found",
      });
    }

    if (!["xlsx", "pdf"].includes(format)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported format. Allowed formats: xlsx, pdf",
      });
    }

    // Never accept collegeId from client.
    // The service resolves the college using authenticated userId.
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
    }

    const reportData = await config.service(userId, req.query);
    const rows = reportData.rows || [];

    const filename = `ims-${reportType}-report-${Date.now()}`;

    let fileBuffer;
    let contentType;
    let extension;

    if (format === "xlsx") {
      fileBuffer = reportExportService.generateExcelBuffer({
        title: config.title,
        columns: config.columns,
        rows,
      });

      contentType =
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

      extension = "xlsx";
    } else {
      fileBuffer = await (
        reportType === "studentProgress"
          ? reportExportService.generateStudentProgressPdfBuffer({
              title: config.title,
              columns: config.columns,
              rows,
            })
          : reportExportService.generatePdfBuffer({
              title: config.title,
              columns: config.columns,
              rows,
            })
      );

      contentType = "application/pdf";
      extension = "pdf";
    }

    res.setHeader("Content-Type", contentType);

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}.${extension}"`
    );

    res.setHeader("Content-Length", fileBuffer.length);

    return res.status(200).send(fileBuffer);
  } catch (error) {
    console.error(`Coordinator ${reportType} report error:`, error);

    const statusCode =
      error.message === "Coordinator profile not found" ||
      error.message === "Coordinator is not assigned to a college" ||
      error.message === "Coordinator college not found"
        ? 403
        : 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 403
          ? error.message
          : "Failed to generate report",
    });
  }
};

export const downloadCoordinatorAttendanceReport = (req, res) =>
  downloadReport(req, res, "attendance", req.params.format);

export const downloadCoordinatorStudentProgressReport = (req, res) =>
  downloadReport(req, res, "studentProgress", req.params.format);

export const downloadCoordinatorInternshipCompletionReport = (req, res) =>
  downloadReport(req, res, "internshipCompletion", req.params.format);

export const downloadCoordinatorCollegeSummaryReport = (req, res) =>
  downloadReport(req, res, "collegeSummary", req.params.format);
