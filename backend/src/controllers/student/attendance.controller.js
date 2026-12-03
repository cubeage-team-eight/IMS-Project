import attendanceService from "../../services/student/attendance.service.js";
import { AuditLog } from "../../models/index.js";

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];

  let ip = forwarded
    ? forwarded.split(",")[0].trim()
    : req.socket.remoteAddress;

  if (ip?.startsWith("::ffff:")) {
    ip = ip.substring(7);
  }

  return ip;
}

const logActivity = async (req, attendance, action, description, type) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action,
      targetType: "Attendance",
      targetId: attendance?.id || null,
      targetName: "Student Attendance",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

const attendanceController = {
  checkIn: async (req, res) => {
    try {
      const userId = req.user.id;
      const { latitude, longitude } = req.body;

      if (latitude === undefined || longitude === undefined) {
        return res.status(400).json({
          success: false,
          message: "Latitude and longitude are required",
        });
      }

      const clientIp = getClientIp(req);

      console.log("Client IP detected:", clientIp);
      console.log("Student GPS:", { latitude, longitude });

      const attendance = await attendanceService.checkIn(
        userId,
        latitude,
        longitude,
        clientIp
      );

      await logActivity(
        req,
        attendance,
        "MARK_ATTENDANCE",
        "Student checked in and marked attendance",
        "CREATE"
      );

      return res.status(201).json({
        success: true,
        message: "Attendance check-in successful",
        data: attendance,
      });
    } catch (error) {
      console.error("Check-in error:", error.message);

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  },

  checkOut: async (req, res) => {
    try {
      const userId = req.user.id;
      const { latitude, longitude } = req.body;

      if (latitude === undefined || longitude === undefined) {
        return res.status(400).json({
          success: false,
          message: "Latitude and longitude are required",
        });
      }

      const clientIp = getClientIp(req);

      console.log("Client IP detected:", clientIp);
      console.log("Student GPS:", { latitude, longitude });

      const attendance = await attendanceService.checkOut(
        userId,
        latitude,
        longitude,
        clientIp
      );

      await logActivity(
        req,
        attendance,
        "ATTENDANCE_CHECK_OUT",
        "Student checked out from attendance",
        "UPDATE"
      );

      return res.status(200).json({
        success: true,
        message: "Attendance check-out successful",
        data: attendance,
      });
    } catch (error) {
      console.error("Check-out error:", error.message);

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  },

  getAttendance: async (req, res) => {
    try {
      const userId = req.user.id;
      const attendance = await attendanceService.getAttendance(userId);

      return res.status(200).json({
        success: true,
        message: "Attendance fetched successfully",
        data: attendance,
      });
    } catch (error) {
      console.error("Get attendance error:", error.message);

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  },
};

export default attendanceController;