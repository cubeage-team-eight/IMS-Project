
import reportExportService from "../../services/reports/report-export.service.js";

import {
  getAttendanceReport,
  getStudentReport,
  getMentorReport,
  getCollegeReport,
  getLeaveReport,
  getPerformanceReport,
  getCertificateReport,
  getMentorFeedbackReport,
  getCompanyFeedbackReport,
} from "../../services/reports/hr-reports.service.js";

const REPORT_CONFIG = {
  attendance: {
    title: "Attendance Report",
    formats: ["xlsx", "pdf"],
    service: getAttendanceReport,
    columns: [
      { header: "Date", key: "date", width: 14 },
      { header: "Enrollment No.", key: "enrollmentNumber", width: 20 },
      { header: "Student Name", key: "studentName", width: 25 },
      { header: "Email", key: "email", width: 28 },
      { header: "College", key: "collegeName", width: 25 },
      { header: "Branch", key: "branch", width: 18 },
      { header: "Check In", key: "checkInTime", width: 20 },
      { header: "Check Out", key: "checkOutTime", width: 20 },
      { header: "Status", key: "status", width: 14 },
      { header: "Method", key: "attendanceMethod", width: 16 },
    ],
  },

  student: {
    title: "Student Report",
    formats: ["xlsx", "pdf"],
    service: getStudentReport,
    columns: [
      { header: "Enrollment No.", key: "enrollmentNumber", width: 20 },
      { header: "Student Name", key: "studentName", width: 25 },
      { header: "Email", key: "email", width: 28 },
      { header: "Phone", key: "phone", width: 16 },
      { header: "College", key: "collegeName", width: 25 },
      { header: "Course", key: "course", width: 18 },
      { header: "Branch", key: "branch", width: 18 },
      { header: "Semester", key: "semester", width: 12 },
      { header: "Status", key: "status", width: 14 },
      { header: "Joining Date", key: "joiningDate", width: 16 },
      { header: "Mentors", key: "mentorNames", width: 25 },
      { header: "Attendance %", key: "attendancePercentage", width: 15 },
      { header: "Evaluations", key: "evaluationCount", width: 13 },
      { header: "Final Evaluations", key: "finalEvaluationCount", width: 17 },
      { header: "Latest Rating", key: "latestOverallRating", width: 15 },
    ],
  },

  mentor: {
    title: "Mentor Report",
    formats: ["pdf"],
    service: getMentorReport,
    columns: [
      { header: "Employee ID", key: "employeeId", width: 16 },
      { header: "Mentor Name", key: "mentorName", width: 24 },
      { header: "Email", key: "email", width: 28 },
      { header: "Phone", key: "phone", width: 16 },
      { header: "Designation", key: "designation", width: 20 },
      { header: "Department", key: "department", width: 20 },
      { header: "Specialization", key: "specialization", width: 22 },
      { header: "Status", key: "status", width: 14 },
      { header: "Max Capacity", key: "maxStudentCapacity", width: 14 },
      { header: "Assigned Students", key: "assignedStudents", width: 16 },
      { header: "Student Names", key: "studentNames", width: 30 },
      { header: "Evaluations", key: "totalEvaluations", width: 13 },
      { header: "Final Evaluations", key: "finalEvaluations", width: 16 },
    ],
  },

  college: {
    title: "College Report",
    formats: ["xlsx", "pdf"],
    service: getCollegeReport,
    columns: [
      { header: "College Name", key: "collegeName", width: 28 },
      { header: "College Code", key: "collegeCode", width: 18 },
      { header: "City", key: "city", width: 18 },
      { header: "State", key: "state", width: 18 },
      { header: "Active College", key: "isActive", width: 15 },
      { header: "Total Students", key: "totalStudents", width: 16 },
      { header: "Active Students", key: "activeStudents", width: 16 },
      { header: "Total Mentors", key: "totalMentors", width: 15 },
      { header: "Attendance %", key: "attendancePercentage", width: 15 },
      { header: "Attendance Records", key: "totalAttendanceRecords", width: 18 },
      { header: "Issued Certificates", key: "issuedCertificates", width: 18 },
      { header: "Revoked Certificates", key: "revokedCertificates", width: 19 },
    ],
  },

  leave: {
    title: "Leave Report",
    formats: ["xlsx"],
    service: getLeaveReport,
    columns: [
      { header: "Student Name", key: "studentName", width: 25 },
      { header: "Enrollment No.", key: "enrollmentNumber", width: 20 },
      { header: "Email", key: "email", width: 28 },
      { header: "Leave Type", key: "leaveType", width: 16 },
      { header: "Start Date", key: "startDate", width: 16 },
      { header: "End Date", key: "endDate", width: 16 },
      { header: "Reason", key: "reason", width: 35 },
      { header: "Status", key: "status", width: 14 },
      { header: "Approved At", key: "approvedAt", width: 20 },
      { header: "Rejection Reason", key: "rejectionReason", width: 30 },
    ],
  },

  performance: {
    title: "Performance Report",
    formats: ["pdf"],
    service: getPerformanceReport,
    columns: [
      { header: "Student Name", key: "studentName", width: 24 },
      { header: "Enrollment No.", key: "enrollmentNumber", width: 18 },
      { header: "College", key: "collegeName", width: 24 },
      { header: "Mentor", key: "mentorName", width: 22 },
      { header: "Technical Skills", key: "technicalSkills", width: 15 },
      { header: "Communication", key: "communicationSkills", width: 15 },
      { header: "Punctuality", key: "punctuality", width: 13 },
      { header: "Teamwork", key: "teamwork", width: 12 },
      { header: "Overall Rating", key: "overallRating", width: 14 },
      { header: "Final Evaluation", key: "isFinal", width: 15 },
      { header: "Remarks", key: "remarks", width: 30 },
      { header: "Recommendation", key: "recommendation", width: 22 },
      { header: "Performance Summary", key: "performanceSummary", width: 40 },
      { header: "Technical Proficiency", key: "technicalProficiency", width: 40 },
      { header: "Evaluated At", key: "evaluatedAt", width: 18 },
    ],
  },

  certificate: {
    title: "Certificate Report",
    formats: ["pdf"],
    service: getCertificateReport,
    columns: [
      { header: "Certificate No.", key: "certificateNumber", width: 22 },
      { header: "Student Name", key: "studentName", width: 25 },
      { header: "Enrollment No.", key: "enrollmentNumber", width: 20 },
      { header: "College", key: "collegeName", width: 25 },
      { header: "Mentor", key: "mentorName", width: 22 },
      { header: "Type", key: "type", width: 18 },
      { header: "Source", key: "source", width: 15 },
      { header: "Status", key: "status", width: 14 },
      { header: "Issue Date", key: "issueDate", width: 16 },
    ],
  },
};

// Existing report download handler
const downloadReport = async (req, res, reportType, format) => {
  try {
    const config = REPORT_CONFIG[reportType];

    if (!config) {
      return res.status(404).json({
        success: false,
        message: "Report type not found",
      });
    }

    if (!config.formats.includes(format)) {
      return res.status(400).json({
        success: false,
        message: `Unsupported format. Allowed formats: ${config.formats.join(", ")}`,
      });
    }

    const reportData = await config.service(req.query);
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
      fileBuffer = await reportExportService.generatePdfBuffer({
        title: config.title,
        columns: config.columns,
        rows,
      });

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
    console.error(`HR ${reportType} report error:`, error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate report",
    });
  }
};

// Dedicated feedback PDF download handler
const downloadFeedbackReport = async (
  req,
  res,
  reportType,
  service,
  title,
  feedbackType
) => {
  try {
    if (req.params.format !== "pdf") {
      return res.status(400).json({
        success: false,
        message: "Only PDF format is supported for feedback reports",
      });
    }

    if (feedbackType === "mentor") {
      const type = req.query.type || "all";

      if (!["individual", "all", "no-feedback"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid mentor feedback report type",
        });
      }

      if (type === "individual" && !req.query.mentorId) {
        return res.status(400).json({
          success: false,
          message: "Mentor ID is required for an individual report",
        });
      }

      title =
        type === "individual"
          ? "Individual Mentor Feedback Report"
          : type === "no-feedback"
            ? "Mentors With No Feedback Report"
            : "All Mentors Feedback Report";
    }

    const reportData =
      feedbackType === "mentor"
        ? await service({
            ...req.query,
            type: req.query.type || "all",
          })
        : await service();

    const fileBuffer = await reportExportService.generateFeedbackPdfBuffer({
      title,
      type:
        feedbackType === "company"
          ? "company"
          : req.query.type || "all",
      rows: reportData.rows || [],
    });

    const filename = `ims-${reportType}-${Date.now()}.pdf`;

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    res.setHeader("Content-Length", fileBuffer.length);

    return res.status(200).send(fileBuffer);
  } catch (error) {
    console.error(`HR ${reportType} report error:`, error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate feedback report",
    });
  }
};

// Existing report handlers
export const downloadAttendanceReport = (req, res) =>
  downloadReport(req, res, "attendance", req.params.format);

export const downloadStudentReport = (req, res) =>
  downloadReport(req, res, "student", req.params.format);

export const downloadMentorReport = (req, res) =>
  downloadReport(req, res, "mentor", req.params.format);

export const downloadCollegeReport = (req, res) =>
  downloadReport(req, res, "college", req.params.format);

export const downloadLeaveReport = (req, res) =>
  downloadReport(req, res, "leave", req.params.format);

export const downloadPerformanceReport = (req, res) =>
  downloadReport(req, res, "performance", req.params.format);

export const downloadCertificateReport = (req, res) =>
  downloadReport(req, res, "certificate", req.params.format);

// New feedback report handlers
export const downloadMentorFeedbackReport = (req, res) =>
  downloadFeedbackReport(
    req,
    res,
    "mentor-feedback",
    getMentorFeedbackReport,
    "Mentor Feedback Report",
    "mentor"
  );

export const downloadCompanyFeedbackReport = (req, res) =>
  downloadFeedbackReport(
    req,
    res,
    "company-feedback",
    getCompanyFeedbackReport,
    "Company Feedback Report",
    "company"
  );
