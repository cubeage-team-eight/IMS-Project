
import cloudinary from "../../config/cloudinary.js";
import { AuditLog, QRSession } from "../../models/index.js";
import { refreshMonthlyAttendanceSheet } from "../../services/attendanceMonthlySheets.service.js";

import {
  getMentorBatches,
  createQrSession,
  closeQrSession,
  validateStudentSession,
  submitQrAttendance,
  getMentorSessionList,
  getStudentSessionList,
} from "../../services/qr.service.js";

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
      targetType: "Attendance",
      targetId: targetId || null,
      targetName: targetName || "Attendance",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

const sendError = (res, error) => {
  const message = error?.message || "Something went wrong.";

  let status = 500;
  let responseMessage = "An unexpected server error occurred.";

  if (
    message === "Active mentor profile not found." ||
    message === "Active student profile not found."
  ) {
    status = 403;
    responseMessage = message;
  } else if (message === "Attendance already marked for this session.") {
    status = 409;
    responseMessage = message;
  } else if (message === "Attendance session not found.") {
    status = 404;
    responseMessage = message;
  } else if (
    [
      "Invalid QR code.",
      "Invalid QR token.",
      "This attendance session is closed.",
      "This QR code has expired.",
      "This QR code is not assigned to your batch.",
      "Active batch not assigned to this mentor.",
      "Valid subject name is required.",
      "Session type must be MORNING or EVENING.",
      "Duration must be between 1 and 60 minutes.",
      "A valid secure photo URL is required.",
    ].includes(message)
  ) {
    status = 400;
    responseMessage = message;
  }

  if (status === 500) {
    console.error("QR attendance server error:", error);
  }

  return res.status(status).json({
    success: false,
    message: responseMessage,
  });
};

// Refresh monthly sheet without affecting the main attendance operation
const triggerMonthlyRegisterRefresh = ({ batchId, date = new Date() }) => {
  try {
    const dateValue =
      date instanceof Date ? date : new Date(`${date}T12:00:00+05:30`);

    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(dateValue);

    const year = Number(parts.find((part) => part.type === "year").value);
    const month = Number(parts.find((part) => part.type === "month").value);

    refreshMonthlyAttendanceSheet({ batchId, year, month }).catch((error) => {
      console.error("Monthly attendance sheet refresh failed:", error.message);
    });
  } catch (error) {
    console.error("Monthly attendance refresh trigger failed:", error.message);
  }
};
// Mentor: get assigned batches
export const getBatches = async (req, res) => {
  try {
    const batches = await getMentorBatches(req.user.id);

    return res.status(200).json({
      success: true,
      data: batches,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// Mentor: create QR attendance session
export const createSession = async (req, res) => {
  try {
    const { batchId, subject, durationMinutes, sessionType } = req.body;

   if (!batchId || !subject || !sessionType) {
      return res.status(400).json({
        success: false,
        message: "Batch, subject and session type are required.",
      });
    }

    const session = await createQrSession({
      userId: req.user.id,
      batchId,
      subject,
      durationMinutes,
      sessionType,
    });

    triggerMonthlyRegisterRefresh({ batchId: session.batch.id });

    await logActivity({
      req,
      action: "CREATE_ATTENDANCE_SESSION",
      targetId: session.id,
      targetName: subject,
      description: "Created a QR attendance session",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "QR attendance session created successfully.",
      data: session,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// Mentor: close QR session
export const closeSession = async (req, res) => {
  try {
    const session = await closeQrSession({
      userId: req.user.id,
      sessionId: req.params.sessionId,
    });

    await logActivity({
      req,
      action: "CLOSE_ATTENDANCE_SESSION",
      targetId: req.params.sessionId,
      targetName: "Attendance Session",
      description: "Closed a QR attendance session",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Attendance session closed successfully.",
      data: session,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// Mentor: list own QR sessions
export const getSessions = async (req, res) => {
  try {
    const sessions = await getMentorSessionList(req.user.id);

    return res.status(200).json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// Student: list active QR sessions
export const getStudentSessions = async (req, res) => {
  try {
    const sessions = await getStudentSessionList(req.user.id);

    return res.status(200).json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// Student: validate scanned QR
export const validateSession = async (req, res) => {
  try {
    const { token } = req.body;

    const result = await validateStudentSession({
      userId: req.user.id,
      token,
    });

    return res.status(200).json({
      success: true,
      message: "QR session is valid.",
      data: {
        sessionId: result.session.id,
        subject: result.session.subject,
        batch: result.batch,
        expiresAt: result.session.expiresAt,
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// Student: mark attendance
export const markAttendance = async (req, res) => {
  try {
    const { token } = req.body;

    const photoUrl = req.cloudinaryPhotoUrl;
    const publicId = req.cloudinaryPublicId;

    if (!photoUrl || !publicId) {
      return res.status(400).json({
        success: false,
        message: "Live student photo is required.",
      });
    }

    const attendance = await submitQrAttendance({
      userId: req.user.id,
      token,
      photoUrl,
    });
    try {
      const qrSession = await QRSession.findByPk(attendance.qrSessionId, {
        attributes: ["batchId"],
      });
      if (qrSession) {
        triggerMonthlyRegisterRefresh({
          batchId: qrSession.batchId,
          date: attendance.date,
        });
      }
    } catch (refreshError) {
      console.error("Monthly attendance refresh lookup failed:", refreshError.message);
    }

    await logActivity({
      req,
      action: "MARK_ATTENDANCE",
      targetId: attendance.id,
      targetName: "Student Attendance",
      description: "Marked attendance using QR code",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Attendance marked successfully.",
      data: attendance,
    });
  } catch (error) {
    if (req.cloudinaryPublicId) {
      try {
        const cleanup = await cloudinary.uploader.destroy(
          req.cloudinaryPublicId,
          { resource_type: "image" }
        );

        if (cleanup.result !== "ok" && cleanup.result !== "not found") {
          console.error(
            "Attendance photo cleanup was not confirmed:",
            cleanup.result
          );
        }
      } catch (cleanupError) {
        console.error(
          "Attendance photo cleanup failed:",
          cleanupError.message
        );
      }
    }

    return sendError(res, error);
  }
};
