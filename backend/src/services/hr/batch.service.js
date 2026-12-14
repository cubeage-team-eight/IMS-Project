
import { Op } from "sequelize";
import { sequelize } from "../../config/database.js";

import Batch from "../../models/Batch.js";
import BatchStudent from "../../models/BatchStudent.js";
import Mentor from "../../models/mentor/mentor.js";
import MentorStudent from "../../models/mentor/MentorStudent.js";
import Student from "../../models/student/Student.js";

const batchService = {
  // Create batch
  async createBatch(data) {
    return await Batch.create(data);
  },

  // Get all batches with mentor names
  async getAllBatches() {
    return await Batch.findAll({
      include: [
        {
          model: Mentor,
          as: "mentor",
          required: false,
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  },

  // Get batch by ID with assigned students
  async getBatchById(id) {
    const batch = await Batch.findByPk(id, {
      include: [
        {
          model: Mentor,
          as: "mentor",
          required: false,
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: BatchStudent,
          as: "batchStudents",
          required: false,
          include: [
            {
              model: Student,
              as: "student",
              required: false,
            },
          ],
        },
      ],
    });

    if (!batch) {
      throw new Error("Batch not found");
    }

    return batch;
  },

  // Update batch
  async updateBatch(id, data) {
    const batch = await Batch.findByPk(id);

    if (!batch) {
      throw new Error("Batch not found");
    }

    await batch.update(data);
    return batch;
  },

  // Delete batch
  async deleteBatch(id) {
    const batch = await Batch.findByPk(id);

    if (!batch) {
      throw new Error("Batch not found");
    }

    await BatchStudent.destroy({
      where: { batchId: id },
    });

    await batch.destroy();

    return true;
  },

  // Assign student to batch (existing functionality)
  async assignStudent(batchId, studentId) {
    const batch = await Batch.findByPk(batchId);

    if (!batch) {
      throw new Error("Batch not found");
    }

    const existing = await BatchStudent.findOne({
      where: { batchId, studentId },
    });

    if (existing) {
      throw new Error("Student already assigned to this batch");
    }

    return await BatchStudent.create({
      batchId,
      studentId,
    });
  },

  // Get students who are not assigned to any batch
  async getUnassignedStudents() {
    const assignments = await BatchStudent.findAll({
      attributes: ["studentId"],
      raw: true,
    });

    const assignedIds = assignments.map((item) => item.studentId);

    return await Student.findAll({
      where: assignedIds.length
        ? { id: { [Op.notIn]: assignedIds } }
        : {},
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "enrollmentNumber",
        "course",
        "branch",
        "collegeId",
      ],
      order: [
        ["firstName", "ASC"],
        ["lastName", "ASC"],
      ],
    });
  },

  // Bulk assign students to a batch and its configured mentor
  async assignStudentsToBatch(batchId, studentIds) {
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      throw new Error("Please select at least one student");
    }

    const uniqueStudentIds = [...new Set(studentIds)];

    if (uniqueStudentIds.length !== studentIds.length) {
      throw new Error("Duplicate student IDs are not allowed");
    }

    return await sequelize.transaction(async (transaction) => {
      const batch = await Batch.findByPk(batchId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!batch) {
        throw new Error("Batch not found");
      }

      if (!batch.mentorId) {
        throw new Error(
          "This batch does not have an assigned mentor. Please assign a mentor to the batch first."
        );
      }

      // Lock selected students while checking their assignments
      const students = await Student.findAll({
        where: {
          id: { [Op.in]: uniqueStudentIds },
        },
        attributes: ["id"],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (students.length !== uniqueStudentIds.length) {
        throw new Error("One or more selected students were not found");
      }

      // Check whether any selected student already belongs to a batch
      const existingBatchAssignments = await BatchStudent.findAll({
        where: {
          studentId: { [Op.in]: uniqueStudentIds },
        },
        attributes: ["studentId"],
        transaction,
      });

      if (existingBatchAssignments.length > 0) {
        throw new Error(
          "One or more selected students are already assigned to a batch. Refresh the student list and try again."
        );
      }

      // Check batch capacity
      const currentCount = await BatchStudent.count({
        where: { batchId },
        transaction,
      });

      if (currentCount + uniqueStudentIds.length > batch.capacity) {
        throw new Error(
          `Batch capacity exceeded. Available seats: ${Math.max(
            0,
            batch.capacity - currentCount
          )}`
        );
      }

      // Check existing mentor assignments
      const existingMentorAssignments = await MentorStudent.findAll({
        where: {
          studentId: { [Op.in]: uniqueStudentIds },
        },
        transaction,
      });

      const mentorAssignmentsToActivate = [];
      const mentorAssignmentsToCreate = [];

      for (const studentId of uniqueStudentIds) {
        const existingMentor = existingMentorAssignments.find(
          (item) => item.studentId === studentId
        );

        if (existingMentor) {
          if (existingMentor.mentorId !== batch.mentorId) {
            throw new Error(
              "One or more selected students already have a different mentor assigned. Their existing mentor assignment has not been changed."
            );
          }

          if (existingMentor.status !== "ACTIVE") {
            mentorAssignmentsToActivate.push(existingMentor);
          }
        } else {
          mentorAssignmentsToCreate.push({
            mentorId: batch.mentorId,
            studentId,
            status: "ACTIVE",
          });
        }
      }

      // Create batch assignments
      await BatchStudent.bulkCreate(
        uniqueStudentIds.map((studentId) => ({
          batchId,
          studentId,
        })),
        { transaction }
      );

      // Activate existing same-mentor assignments if necessary
      for (const assignment of mentorAssignmentsToActivate) {
        await assignment.update(
          { status: "ACTIVE" },
          { transaction }
        );
      }

      // Create mentor assignments using the batch's mentor
      if (mentorAssignmentsToCreate.length > 0) {
        await MentorStudent.bulkCreate(
          mentorAssignmentsToCreate,
          { transaction }
        );
      }

      return {
        batchId,
        assignedCount: uniqueStudentIds.length,
        mentorId: batch.mentorId,
      };
    });
  },
};

export default batchService;
