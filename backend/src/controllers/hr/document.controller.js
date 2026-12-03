
import {
  getDocumentsForHR,
  reviewDocument,
} from "../../services/upload.service.js";
import { Document, AuditLog } from "../../models/index.js";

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
      targetType: "Document",
      targetId: targetId || null,
      targetName: targetName || "Student Document",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// HR views submitted documents
export const getDocuments = async (req, res) => {
  try {
    const documents = await getDocumentsForHR(req.query.status);

    return res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// HR dashboard document statistics
export const getDocumentStats = async (req, res) => {
  try {
    const [pending, verified, rejected, total] = await Promise.all([
      Document.count({ where: { status: "PENDING" } }),
      Document.count({ where: { status: "VERIFIED" } }),
      Document.count({ where: { status: "REJECTED" } }),
      Document.count(),
    ]);

    return res.status(200).json({
      success: true,
      data: { pending, verified, rejected, total },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// HR approves or rejects a document
export const reviewStudentDocument = async (req, res) => {
  try {
    const { status, reviewReason } = req.body;

    const document = await reviewDocument(
      req.params.id,
      req.user.id,
      status,
      reviewReason
    );

    const isApproved = status.toUpperCase() === "VERIFIED";

    await logActivity({
      req,
      action: isApproved ? "APPROVE_DOCUMENT" : "REJECT_DOCUMENT",
      targetId: document.id || req.params.id,
      targetName: "Student Document",
      description: isApproved
        ? "Approved a student document"
        : "Rejected a student document",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: `Document ${status.toLowerCase()} successfully`,
      data: document,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
