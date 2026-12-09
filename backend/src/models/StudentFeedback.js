import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const StudentFeedback = sequelize.define(
  "StudentFeedback",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    batchId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    mentorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // Mentor Feedback
    mentorCommunication: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    mentorGuidance: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    mentorAvailability: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    mentorTechnicalSupport: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    mentorExperience: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    mentorSuggestions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // Company Feedback
    companyEnvironment: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    companyLearning: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    companyTaskAllocation: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    companyCollaboration: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    companyExperience: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    companySuggestions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "student_feedback",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["studentId", "batchId"],
        name: "student_feedback_student_batch_unique",
      },
    ],
  }
);

export default StudentFeedback;