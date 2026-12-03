import studentUploadService from "../../services/coordinator/studentUpload.service.js";
import { AuditLog } from "../../models/index.js";

const bulkUploadStudents = async (req, res) => {
  try {
    if (!req.file) {
      throw new Error("A file is required");
    }

    const summary = await studentUploadService.bulkUploadStudents(
      req.user.id,
      req.file.buffer
    );

    try {
      await AuditLog.create({
        userId: req.user?.id || null,
        action: "BULK_UPLOAD_STUDENTS",
        targetType: "Student",
        targetId: null,
        targetName: "Bulk Student Upload",
        description: `${summary.created} of ${summary.totalRows} students created through bulk upload`,
        type: "CREATE",
      });
    } catch (logError) {
      console.error("Audit Log Save Error:", logError.message);
    }

    return res.status(201).json({
      success: true,
      message: `${summary.created} of ${summary.totalRows} students created`,
      data: summary,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export default { bulkUploadStudents };