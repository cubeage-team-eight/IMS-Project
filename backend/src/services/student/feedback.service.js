
import { Op } from "sequelize";

import Student from "../../models/student/Student.js";
import Batch from "../../models/Batch.js";
import BatchStudent from "../../models/BatchStudent.js";
import Mentor from "../../models/mentor/mentor.js";
import StudentFeedback from "../../models/StudentFeedback.js";

const feedbackService = {
  // Get the student's assigned batch and mentor automatically
  async getMyInternships(userId) {
    const student = await Student.findOne({
      where: { userId },
    });

    if (!student) {
      throw new Error("Student profile not found");
    }

    const assignments = await BatchStudent.findAll({
      where: { studentId: student.id },
      attributes: ["batchId"],
      raw: true,
    });

    const batchIds = [...new Set(assignments.map((item) => item.batchId))];

    if (!batchIds.length) return [];

    const batches = await Batch.findAll({
      where: { id: { [Op.in]: batchIds } },
      order: [["createdAt", "DESC"]],
    });

    const submittedFeedback = await StudentFeedback.findAll({
      where: {
        studentId: student.id,
        batchId: { [Op.in]: batchIds },
      },
      attributes: ["batchId"],
      raw: true,
    });

    const submittedIds = new Set(
      submittedFeedback.map((item) => item.batchId)
    );

    return Promise.all(
      batches.map(async (batch) => {
        let assignedMentor = null;

        if (batch.mentorId) {
          assignedMentor = await Mentor.findByPk(batch.mentorId, {
            attributes: ["id", "firstName", "lastName", "email"],
          });
        }

        return {
          ...batch.toJSON(),
          mentor: assignedMentor,
          hasSubmittedFeedback: submittedIds.has(batch.id),
        };
      })
    );
  },

  // Submit feedback using the student's actual assigned batch
  async submitFeedback(userId, data) {
    const student = await Student.findOne({
      where: { userId },
    });

    if (!student) {
      throw new Error("Student profile not found");
    }

    const assignments = await BatchStudent.findAll({
      where: { studentId: student.id },
      attributes: ["batchId"],
      raw: true,
    });

    const batchIds = [...new Set(assignments.map((item) => item.batchId))];

    if (!batchIds.length) {
      throw new Error("No internship batch is assigned to you");
    }

    if (batchIds.length > 1) {
      throw new Error("Multiple batch assignments found. Please contact HR.");
    }

    const batchId = batchIds[0];

    const batch = await Batch.findByPk(batchId);

    if (!batch) {
      throw new Error("Internship batch not found");
    }

    const existingFeedback = await StudentFeedback.findOne({
      where: {
        studentId: student.id,
        batchId,
      },
    });

    if (existingFeedback) {
      throw new Error("Feedback has already been submitted");
    }

    return StudentFeedback.create({
      studentId: student.id,
      batchId,
      mentorId: batch.mentorId || null,

      mentorCommunication: data.mentorCommunication,
      mentorGuidance: data.mentorGuidance,
      mentorAvailability: data.mentorAvailability,
      mentorTechnicalSupport: data.mentorTechnicalSupport,
      mentorExperience: data.mentorExperience,
      mentorSuggestions: data.mentorSuggestions,

      companyEnvironment: data.companyEnvironment,
      companyLearning: data.companyLearning,
      companyTaskAllocation: data.companyTaskAllocation,
      companyCollaboration: data.companyCollaboration,
      companyExperience: data.companyExperience,
      companySuggestions: data.companySuggestions,
    });
  },

  // Get previously submitted feedback
  async getMyFeedback(userId) {
    const student = await Student.findOne({
      where: { userId },
    });

    if (!student) {
      throw new Error("Student profile not found");
    }

    const feedback = await StudentFeedback.findAll({
      where: { studentId: student.id },
      order: [["createdAt", "DESC"]],
    });

    const batchIds = [...new Set(feedback.map((item) => item.batchId))];

    if (!batchIds.length) return [];

    const batches = await Batch.findAll({
      where: { id: { [Op.in]: batchIds } },
      attributes: ["id", "name", "designation", "startDate", "endDate"],
    });

    const batchMap = new Map(
      batches.map((batch) => [batch.id, batch])
    );

    return feedback.map((item) => ({
      ...item.toJSON(),
      batch: batchMap.get(item.batchId) || null,
    }));
  },
};

export default feedbackService;
