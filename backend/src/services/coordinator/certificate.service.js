
import path from "path";

import Certificate from "../../models/Certificate.js";
import Student from "../../models/student/Student.js";
import College from "../../models/College.js";
import Mentor from "../../models/mentor/mentor.js";
import CollegeCoordinator from "../../models/coordinator/CollegeCoordinator.js";
import Batch from "../../models/Batch.js";
import BatchStudent from "../../models/BatchStudent.js";
import certificatePdfService from "../pdf/certificate-pdf.service.js";

// Get logged-in coordinator
const getCoordinator = async (userId) => {
  const coordinator = await CollegeCoordinator.findOne({
    where: { userId },
  });

  if (!coordinator) {
    throw new Error("Coordinator profile not found");
  }

  return coordinator;
};

// Prepare individual document details
const getDocumentDetails = (certificate) => ({
  certificateId: certificate?.id || null,
  certificateNumber: certificate?.certificateNumber || null,
  issueDate: certificate?.issueDate || null,
  status: !certificate
    ? "Pending"
    : certificate.status === "ISSUED"
      ? "Ready"
      : "Revoked",
});

// Get certificates grouped by student
const getCollegeCertificates = async (userId) => {
  const coordinator = await getCoordinator(userId);

  const students = await Student.findAll({
    where: { collegeId: coordinator.collegeId },
    order: [["createdAt", "DESC"]],
  });

  if (!students.length) return [];

  const studentIds = students.map((student) => student.id);

  const [certificates, batchLinks] = await Promise.all([
    Certificate.findAll({
      where: { studentId: studentIds },
      order: [["createdAt", "DESC"]],
    }),
    BatchStudent.findAll({
      where: { studentId: studentIds },
    }),
  ]);

  const batchIds = [...new Set(batchLinks.map((link) => link.batchId))];

  const batches = batchIds.length
    ? await Batch.findAll({ where: { id: batchIds } })
    : [];

  const batchNameById = {};
  batches.forEach((batch) => {
    batchNameById[batch.id] = batch.name;
  });

  // Keep the latest document of each type for every student
  const documentsByStudent = {};

  certificates.forEach((certificate) => {
    const studentId = certificate.studentId;

    if (!documentsByStudent[studentId]) {
      documentsByStudent[studentId] = {
        internshipLetter: null,
        offerLetter: null,
        completionCertificate: null,
      };
    }

    const documents = documentsByStudent[studentId];

    if (
      certificate.type === "Internship Letter" &&
      !documents.internshipLetter
    ) {
      documents.internshipLetter = certificate;
    }

    if (
      certificate.type === "Offer Letter" &&
      !documents.offerLetter
    ) {
      documents.offerLetter = certificate;
    }

    // Uploaded Certificate or automatically generated certificate
    if (
      (certificate.type === "Certificate" ||
        (!certificate.type && certificate.source === "GENERATED")) &&
      !documents.completionCertificate
    ) {
      documents.completionCertificate = certificate;
    }
  });

  // Get first assigned batch for each student
  const batchByStudent = {};

  batchLinks.forEach((link) => {
    if (!batchByStudent[link.studentId]) {
      batchByStudent[link.studentId] =
        batchNameById[link.batchId] || "N/A";
    }
  });

  return students.map((student) => {
    const documents = documentsByStudent[student.id] || {
      internshipLetter: null,
      offerLetter: null,
      completionCertificate: null,
    };

    const completionCertificate = documents.completionCertificate;

    return {
      studentId: student.id,
      name: `${student.firstName} ${student.lastName || ""}`.trim(),
      batch: batchByStudent[student.id] || "N/A",

      // Main certificate details
      certificateNo:
        completionCertificate?.certificateNumber || "—",
      issueDate: completionCertificate?.issueDate || null,

      // Individual document details
      internshipLetter: getDocumentDetails(
        documents.internshipLetter
      ),

      offerLetter: getDocumentDetails(
        documents.offerLetter
      ),

      completionCertificate: getDocumentDetails(
        completionCertificate
      ),
    };
  });
};

// Download a specific certificate belonging to coordinator's college
const downloadCollegeCertificate = async (
  userId,
  certificateId,
  res
) => {
  const coordinator = await getCoordinator(userId);

  const certificate = await Certificate.findByPk(certificateId);

  if (!certificate || certificate.status !== "ISSUED") {
    throw new Error("Issued certificate not found");
  }

  const student = await Student.findOne({
    where: {
      id: certificate.studentId,
      collegeId: coordinator.collegeId,
    },
  });

  if (!student) {
    throw new Error("Certificate not found in your college");
  }

  // Download uploaded document
  if (certificate.source === "UPLOADED") {
    const fileName = path.basename(certificate.fileUrl || "");

    if (!fileName) {
      throw new Error("Certificate file not found");
    }

    const filePath = path.join(
      process.cwd(),
      "uploads",
      "certificates",
      fileName
    );

    return res.download(filePath);
  }

  // Generate completion certificate PDF
  const college = await College.findByPk(student.collegeId);

  const mentor = certificate.mentorId
    ? await Mentor.findByPk(certificate.mentorId)
    : null;

  const data = {
    studentName: `${student.firstName} ${student.lastName || ""}`.trim(),
    course: student.course || "N/A",
    collegeName: college?.name || "N/A",
    mentorName: mentor
      ? `${mentor.firstName} ${mentor.lastName || ""}`.trim()
      : "N/A",
    startDate: student.joiningDate || "N/A",
    endDate: certificate.issueDate,
    certificateNumber: certificate.certificateNumber,
    issueDate: certificate.issueDate,
  };

  return certificatePdfService.generateCertificatePDF(res, data);
};

export default {
  getCollegeCertificates,
  downloadCollegeCertificate,
};
