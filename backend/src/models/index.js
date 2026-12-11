
import User from "./User.js";
import Role from "./Role.js";
import College from "./College.js";
import Student from "./student/Student.js";
import Batch from "./Batch.js";
import BatchStudent from "./BatchStudent.js";
import Mentor from "./mentor/mentor.js";
import MentorStudent from "./mentor/MentorStudent.js";
import CollegeCoordinator from "./coordinator/CollegeCoordinator.js";
import CollegeCoordinatorInvitation from "./CollegeCoordinatorInvitation.js";
import Project from "./project/Project.js";
import ProjectStudent from "./project/ProjectStudent.js";
import ProjectMentor from "./project/ProjectMentor.js";
import Document from "./Document.js";
import DailyReport from "./DailyReport.js";
import Certificate from "./Certificate.js";
import Leave from "./Leave.js";
import Holiday from "./Holiday.js";
import PerformanceEvaluation from "./PerformanceEvaluation.js";
import StudentFeedback from "./StudentFeedback.js";

// QR Attendance Models
import Attendance from "./Attendance.js";
import QRSession from "./QRSession.js";
import AttendanceSyncOutbox from "./AttendanceSyncOutbox.js";
import AuditLog from "./AuditLog.js";

// College â†’ Coordinators
College.hasMany(CollegeCoordinator, {
  foreignKey: "collegeId",
  as: "coordinators",
});

CollegeCoordinator.belongsTo(College, {
  foreignKey: "collegeId",
  as: "college",
});

User.hasOne(CollegeCoordinator, {
  foreignKey: "userId",
  as: "collegeCoordinatorProfile",
});

CollegeCoordinator.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

College.hasMany(CollegeCoordinatorInvitation, {
  foreignKey: "collegeId",
  as: "coordinatorInvitations",
  onUpdate: "CASCADE",
  onDelete: "CASCADE",
});

CollegeCoordinatorInvitation.belongsTo(College, {
  foreignKey: "collegeId",
  as: "college",
  onUpdate: "CASCADE",
  onDelete: "CASCADE",
});

Role.hasMany(CollegeCoordinatorInvitation, {
  foreignKey: "roleId",
  as: "coordinatorInvitations",
  onUpdate: "CASCADE",
  onDelete: "RESTRICT",
});

CollegeCoordinatorInvitation.belongsTo(Role, {
  foreignKey: "roleId",
  as: "role",
  onUpdate: "CASCADE",
  onDelete: "RESTRICT",
});

User.hasMany(CollegeCoordinatorInvitation, {
  foreignKey: "createdBy",
  as: "createdCoordinatorInvitations",
  onUpdate: "CASCADE",
  onDelete: "SET NULL",
});

CollegeCoordinatorInvitation.belongsTo(User, {
  foreignKey: "createdBy",
  as: "inviter",
  onUpdate: "CASCADE",
  onDelete: "SET NULL",
});

// User â†’ AuditLog
User.hasMany(Holiday, {
  foreignKey: "createdBy",
  as: "createdHolidays",
});

Holiday.belongsTo(User, {
  foreignKey: "createdBy",
  as: "creator",
});

Holiday.belongsTo(Batch, {
  foreignKey: "batchId",
  as: "batch",
});

Batch.hasMany(Holiday, {
  foreignKey: "batchId",
  as: "holidays",
});

User.hasMany(AuditLog, {
  foreignKey: "userId",
  as: "activities",
});

AuditLog.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User â†’ Role
Role.hasMany(User, {
  foreignKey: "roleId",
  as: "users",
});

User.belongsTo(Role, {
  foreignKey: "roleId",
  as: "role",
});

// User â†’ Student
User.hasOne(Student, {
  foreignKey: "userId",
  as: "studentProfile",
});

Student.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// College â†’ Students
College.hasMany(Student, {
  foreignKey: "collegeId",
  as: "students",
});

Student.belongsTo(College, {
  foreignKey: "collegeId",
  as: "college",
});

// Batch â†’ Mentor
Batch.belongsTo(Mentor, {
  foreignKey: "mentorId",
  as: "mentor",
});

Mentor.hasMany(Batch, {
  foreignKey: "mentorId",
  as: "batches",
});

// Batch â†’ BatchStudent
Batch.hasMany(BatchStudent, {
  foreignKey: "batchId",
  as: "batchStudents",
});

BatchStudent.belongsTo(Batch, {
  foreignKey: "batchId",
  as: "batch",
});

BatchStudent.belongsTo(Student, {
  foreignKey: "studentId",
  as: "student",
});

Student.hasMany(BatchStudent, {
  foreignKey: "studentId",
  as: "batchAssignments",
});

// Student â†’ Documents
Student.hasMany(Document, {
  foreignKey: "studentId",
  as: "documents",
});

Document.belongsTo(Student, {
  foreignKey: "studentId",
  as: "student",
});

// Document â†’ Reviewer
Document.belongsTo(User, {
  foreignKey: "reviewedBy",
  as: "reviewer",
});

User.hasMany(Document, {
  foreignKey: "reviewedBy",
  as: "reviewedDocuments",
});

// Mentor â†” Student
Mentor.belongsToMany(Student, {
  through: MentorStudent,
  foreignKey: "mentorId",
  otherKey: "studentId",
  as: "students",
});

Student.belongsToMany(Mentor, {
  through: MentorStudent,
  foreignKey: "studentId",
  otherKey: "mentorId",
  as: "mentors",
});

// MentorStudent direct associations
MentorStudent.belongsTo(Student, {
  foreignKey: "studentId",
  as: "student",
});

MentorStudent.belongsTo(Mentor, {
  foreignKey: "mentorId",
  as: "mentor",
});

// Project â†” Student
Project.belongsToMany(Student, {
  through: ProjectStudent,
  foreignKey: "projectId",
  otherKey: "studentId",
  as: "students",
});

Student.belongsToMany(Project, {
  through: ProjectStudent,
  foreignKey: "studentId",
  otherKey: "projectId",
  as: "projects",
});

// Project â†” Mentor
Project.belongsToMany(Mentor, {
  through: ProjectMentor,
  foreignKey: "projectId",
  otherKey: "mentorId",
  as: "mentors",
});

Mentor.belongsToMany(Project, {
  through: ProjectMentor,
  foreignKey: "mentorId",
  otherKey: "projectId",
  as: "projects",
});

// QRSession â†’ Mentor
QRSession.belongsTo(Mentor, {
  foreignKey: "mentorId",
  as: "mentor",
});

Mentor.hasMany(QRSession, {
  foreignKey: "mentorId",
  as: "qrSessions",
});

// QRSession â†’ Batch
QRSession.belongsTo(Batch, {
  foreignKey: "batchId",
  as: "batch",
});

Batch.hasMany(QRSession, {
  foreignKey: "batchId",
  as: "qrSessions",
});

// QRSession â†’ Attendance
QRSession.hasMany(Attendance, {
  foreignKey: "qrSessionId",
  as: "attendanceRecords",
});

Attendance.belongsTo(QRSession, {
  foreignKey: "qrSessionId",
  as: "qrSession",
});

// Attendance â†’ Student
Attendance.belongsTo(Student, {
  foreignKey: "studentId",
  as: "student",
});

Student.hasMany(Attendance, {
  foreignKey: "studentId",
  as: "attendanceRecords",
});

// Student → Feedback
Student.hasMany(StudentFeedback, {
  foreignKey: "studentId",
  as: "feedbacks",
});

StudentFeedback.belongsTo(Student, {
  foreignKey: "studentId",
  as: "student",
});

// Batch → Student Feedback
Batch.hasMany(StudentFeedback, {
  foreignKey: "batchId",
  as: "feedbacks",
});

StudentFeedback.belongsTo(Batch, {
  foreignKey: "batchId",
  as: "batch",
});

export {
  User,
  Role,
  College,
  Student,
  Mentor,
  MentorStudent,
  CollegeCoordinator,
  CollegeCoordinatorInvitation,
  Project,
  ProjectStudent,
  ProjectMentor,
  Document,
  Batch,
  BatchStudent,
  DailyReport,
  Certificate,
  Leave,
  Holiday,
  PerformanceEvaluation,
  StudentFeedback,
  Attendance,
  QRSession,
  AttendanceSyncOutbox,
  AuditLog,
};

