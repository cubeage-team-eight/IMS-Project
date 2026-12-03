import {
  uploadStudentDocument,
  getStudentDocuments,
} from "../../services/upload.service.js";
import { AuditLog } from "../../models/index.js";

const logActivity = async (req, document) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action: "UPLOAD_DOCUMENT",
      targetType: "StudentDocument",
      targetId: document?.id || null,
      targetName: document?.documentType || "Student Document",
      description: `Student uploaded ${document?.documentType || "a document"} for verification`,
      type: "CREATE",
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Student uploads a document
export const uploadDocument = async (req, res) => {
  try {
    const document = await uploadStudentDocument(
      req.user.id,
      req.file,
      req.body.documentType
    );

    await logActivity(req, document);

    return res.status(201).json({
      success: true,
      message: "Document uploaded successfully. Waiting for HR verification.",
      data: document,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Student views their documents and verification statuses
export const getMyDocuments = async (req, res) => {
  try {
    const documents = await getStudentDocuments(req.user.id);

    return res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};