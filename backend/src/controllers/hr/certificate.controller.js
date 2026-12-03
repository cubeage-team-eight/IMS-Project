
import certificateService from "../../services/hr/certificate.service.js";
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
      targetType: "Certificate",
      targetId: targetId || null,
      targetName: targetName || "Certificate",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Download certificate PDF
const downloadCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    await certificateService.downloadCertificate(certificateId, res);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all certificates
const getAllCertificates = async (req, res) => {
  try {
    const certificates = await certificateService.getAllCertificates();

    return res.status(200).json({
      success: true,
      count: certificates.length,
      data: certificates,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Upload certificate
const uploadCertificate = async (req, res) => {
  try {
    const { studentId, type } = req.body;

    if (!req.file) {
      throw new Error("Certificate file is required");
    }

    const fileUrl = `/uploads/certificates/${req.file.filename}`;

    const certificate = await certificateService.uploadCertificate(
      studentId,
      fileUrl,
      type
    );

    await logActivity({
      req,
      action: "UPLOAD_CERTIFICATE",
      targetId: certificate.id,
      targetName: type || "Student Certificate",
      description: "Uploaded a student certificate",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Certificate uploaded successfully",
      data: certificate,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Permanently delete certificate
const deleteCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;

    const result = await certificateService.deleteCertificate(certificateId);

    await logActivity({
      req,
      action: "DELETE_CERTIFICATE",
      targetId: certificateId,
      targetName: "Certificate",
      description: "Permanently deleted a certificate",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Certificate permanently deleted successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export default {
  downloadCertificate,
  getAllCertificates,
  uploadCertificate,
  deleteCertificate,
};
