
import { Op } from "sequelize";

import {
  Student,
  College,
  Mentor,
  MentorStudent,
  Attendance,
  PerformanceEvaluation,
  CollegeCoordinator,
  Batch,
} from "../../models/index.js";

import Internship from "../../models/Internship.js";
import InternshipAssignment from "../../models/InternshipAssignment.js";
import Task from "../../models/Task.js";

// Get logged-in coordinator's college
const getCoordinatorCollege = async (userId) => {
  const coordinator = await CollegeCoordinator.findOne({
    where: { userId },
    raw: true,
  });

  if (!coordinator?.collegeId) {
    throw new Error("Coordinator profile not found");
  }

  const college = await College.findByPk(coordinator.collegeId, {
    raw: true,
  });

  if (!college) {
    throw new Error("Coordinator college not found");
  }

  return college;
};

// Fetch students belonging to coordinator's college
const getStudents = async (collegeId, filters = {}) => {
  const where = { collegeId };

  if (filters.status) where.status = filters.status;
  if (filters.branch) where.branch = filters.branch;

  if (filters.search) {
    where[Op.or] = [
      { firstName: { [Op.iLike]: `%${filters.search}%` } },
      { lastName: { [Op.iLike]: `%${filters.search}%` } },
      { email: { [Op.iLike]: `%${filters.search}%` } },
      { enrollmentNumber: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Student.findAll({
    where,
    order: [["createdAt", "DESC"]],
    raw: true,
  });
};

// Optional date range
const getDateFilter = (filters = {}) => {
  if (!filters.startDate && !filters.endDate) return null;

  return {
    [Op.between]: [
      filters.startDate || "2000-01-01",
      filters.endDate || "2999-12-31",
    ],
  };
};

// Attendance calculation: HALF_DAY counts as 0.5
const getAttendanceSummary = (records = []) => {
  const present = records.filter(
    (record) => record.status === "PRESENT"
  ).length;

  const halfDay = records.filter(
    (record) => record.status === "HALF_DAY"
  ).length;

  const absent = records.filter(
    (record) => record.status === "ABSENT"
  ).length;

  const percentage =
    records.length > 0
      ? Number(
          (((present + halfDay * 0.5) / records.length) * 100).toFixed(2)
        )
      : 0;

  return {
    totalRecords: records.length,
    present,
    halfDay,
    absent,
    attendancePercentage: percentage,
  };
};

const getCollegeAttendance = async (studentIds, filters = {}) => {
  if (!studentIds.length) return [];

  const where = {
    studentId: { [Op.in]: studentIds },
  };

  const dateFilter = getDateFilter(filters);

  if (dateFilter) where.date = dateFilter;
  if (filters.attendanceStatus) where.status = filters.attendanceStatus;

  return Attendance.findAll({
    where,
    order: [["date", "DESC"]],
    raw: true,
  });
};

const getMentorAssignments = async (studentIds) => {
  if (!studentIds.length) return [];

  return MentorStudent.findAll({
    where: {
      studentId: { [Op.in]: studentIds },
      status: "ACTIVE",
    },
    raw: true,
  });
};

const getMentorNames = async (assignments) => {
  const mentorIds = [
    ...new Set(assignments.map((item) => item.mentorId)),
  ];

  if (!mentorIds.length) return new Map();

  const mentors = await Mentor.findAll({
    where: { id: { [Op.in]: mentorIds } },
    attributes: ["id", "firstName", "lastName"],
    raw: true,
  });

  return new Map(
    mentors.map((mentor) => [
      mentor.id,
      `${mentor.firstName} ${mentor.lastName || ""}`.trim(),
    ])
  );
};

// 1. Attendance Report
export const getCoordinatorAttendanceReport = async (
  userId,
  filters = {}
) => {
  const college = await getCoordinatorCollege(userId);
  const students = await getStudents(college.id, filters);

  const studentIds = students.map((student) => student.id);

  const attendance = await getCollegeAttendance(studentIds, filters);

  const studentMap = new Map(
    students.map((student) => [student.id, student])
  );

  const rows = attendance.map((record) => {
    const student = studentMap.get(record.studentId);

    return {
      date: record.date,
      enrollmentNumber: student?.enrollmentNumber || "-",
      studentName: student
        ? `${student.firstName} ${student.lastName || ""}`.trim()
        : "-",
      email: student?.email || "-",
      branch: student?.branch || "-",
      checkInTime: record.checkInTime,
      checkOutTime: record.checkOutTime,
      status: record.status,
      attendanceMethod: record.attendanceMethod,
    };
  });

  return {
    collegeName: college.name,
    totalStudents: students.length,
    summary: getAttendanceSummary(attendance),
    rows,
  };
};

// 2. Student Progress Report
export const getCoordinatorStudentProgressReport = async (
  userId,
  filters = {}
) => {
  const college = await getCoordinatorCollege(userId);
  const students = await getStudents(college.id, filters);

  const studentIds = students.map((student) => student.id);

  if (!studentIds.length) {
    return {
      collegeName: college.name,
      totalStudents: 0,
      rows: [],
    };
  }

  const [
    tasks,
    evaluations,
    assignments,
    attendance,
    mentorAssignments,
  ] = await Promise.all([
    Task.findAll({
      where: { assignedTo: { [Op.in]: studentIds } },
      raw: true,
    }),

    PerformanceEvaluation.findAll({
      where: { studentId: { [Op.in]: studentIds } },
      order: [["createdAt", "DESC"]],
      raw: true,
    }),

    InternshipAssignment.findAll({
      where: { studentId: { [Op.in]: studentIds } },
      raw: true,
    }),

    getCollegeAttendance(studentIds, filters),

    getMentorAssignments(studentIds),
  ]);

  const mentorMap = await getMentorNames(mentorAssignments);

  const rows = students.map((student) => {
    const studentTasks = tasks.filter(
      (task) => task.assignedTo === student.id
    );

    const studentEvaluations = evaluations.filter(
      (evaluation) => evaluation.studentId === student.id
    );

    const studentAssignments = assignments.filter(
      (assignment) => assignment.studentId === student.id
    );

    const studentAttendance = attendance.filter(
      (record) => record.studentId === student.id
    );

    const assignedMentors = mentorAssignments
      .filter((assignment) => assignment.studentId === student.id)
      .map((assignment) => mentorMap.get(assignment.mentorId))
      .filter(Boolean);

    const completedTasks = studentTasks.filter(
      (task) => task.status === "COMPLETED"
    ).length;

    const completedAssignments = studentAssignments.filter(
      (assignment) => assignment.status === "COMPLETED"
    ).length;

    const finalEvaluations = studentEvaluations.filter(
      (evaluation) => evaluation.isFinal
    );

    const latestEvaluation = studentEvaluations[0];

    const getFeedbackValue = (label, nextLabel) => {
      const remarks = latestEvaluation?.remarks || "";
      const start = remarks.indexOf(`${label}:`);

      if (start === -1) return "-";

      const valueStart = start + label.length + 1;
      const end = nextLabel
        ? remarks.indexOf(`\n\n${nextLabel}:`, valueStart)
        : -1;

      return remarks.slice(valueStart, end === -1 ? undefined : end).trim() || "-";
    };

    return {
      enrollmentNumber: student.enrollmentNumber,
      studentName: `${student.firstName} ${student.lastName || ""}`.trim(),
      email: student.email,
      branch: student.branch,
      semester: student.semester,
      status: student.status,

      mentorNames: [...new Set(assignedMentors)].join(", "),

      totalTasks: studentTasks.length,
      completedTasks,
      pendingTasks: studentTasks.filter(
        (task) => task.status === "ASSIGNED"
      ).length,
      inProgressTasks: studentTasks.filter(
        (task) => task.status === "IN_PROGRESS"
      ).length,
      submittedTasks: studentTasks.filter(
        (task) => task.status === "SUBMITTED"
      ).length,
      revisionRequiredTasks: studentTasks.filter(
        (task) => task.status === "REVISION_REQUIRED"
      ).length,

      taskCompletionPercentage:
        studentTasks.length > 0
          ? Number(
              ((completedTasks / studentTasks.length) * 100).toFixed(2)
            )
          : 0,

      totalInternshipAssignments: studentAssignments.length,
      completedInternshipAssignments: completedAssignments,

      internshipAssignmentCompletionPercentage:
        studentAssignments.length > 0
          ? Number(
              (
                (completedAssignments / studentAssignments.length) *
                100
              ).toFixed(2)
            )
          : 0,

      attendancePercentage:
        getAttendanceSummary(studentAttendance).attendancePercentage,

      totalEvaluations: studentEvaluations.length,
      finalEvaluations: finalEvaluations.length,
      latestOverallRating: latestEvaluation?.overallRating ?? "-",
      recommendation: getFeedbackValue("Recommendation", "Performance Summary"),
      performanceSummary: getFeedbackValue("Performance Summary", "Technical Proficiency"),
      technicalProficiency: getFeedbackValue("Technical Proficiency"),
    };
  });

  return {
    collegeName: college.name,
    totalStudents: students.length,
    rows,
  };
};

// 3. Internship Completion Report
export const getCoordinatorInternshipCompletionReport = async (
  userId,
  filters = {}
) => {
  const college = await getCoordinatorCollege(userId);

  const batches = await Batch.findAll({
    where: { collegeId: college.id },
    raw: true,
  });

  const batchIds = batches.map((batch) => batch.id);

  if (!batchIds.length) {
    return {
      collegeName: college.name,
      totalInternships: 0,
      rows: [],
    };
  }

  const internships = await Internship.findAll({
    where: { batchId: { [Op.in]: batchIds } },
    order: [["createdAt", "DESC"]],
    raw: true,
  });

  const internshipIds = internships.map(
    (internship) => internship.id
  );

  if (!internshipIds.length) {
    return {
      collegeName: college.name,
      totalInternships: 0,
      rows: [],
    };
  }

  const assignments = await InternshipAssignment.findAll({
    where: { internshipId: { [Op.in]: internshipIds } },
    raw: true,
  });

  const studentIds = [
    ...new Set(assignments.map((assignment) => assignment.studentId)),
  ];

  const students = studentIds.length
    ? await Student.findAll({
        where: {
          id: { [Op.in]: studentIds },
          collegeId: college.id,
        },
        raw: true,
      })
    : [];

  const studentMap = new Map(
    students.map((student) => [student.id, student])
  );

  const batchMap = new Map(
    batches.map((batch) => [batch.id, batch])
  );

  const rows = internships.map((internship) => {
    const batch = batchMap.get(internship.batchId);

    const internshipAssignments = assignments.filter(
      (assignment) => assignment.internshipId === internship.id
    );

    const validAssignments = internshipAssignments.filter(
      (assignment) => studentMap.has(assignment.studentId)
    );

    const completed = validAssignments.filter(
      (assignment) => assignment.status === "COMPLETED"
    ).length;

    const inProgress = validAssignments.filter(
      (assignment) => assignment.status === "IN_PROGRESS"
    ).length;

    const pending = validAssignments.filter(
      (assignment) => assignment.status === "PENDING"
    ).length;

    return {
      internshipName: internship.name,
      companyName: internship.companyName,
      batchName: batch?.name || "-",
      startDate: internship.startDate,
      endDate: internship.endDate,
      internshipStatus: internship.status,
      totalStudents: validAssignments.length,
      completedAssignments: completed,
      inProgressAssignments: inProgress,
      pendingAssignments: pending,
      assignmentCompletionPercentage:
        validAssignments.length > 0
          ? Number(
              ((completed / validAssignments.length) * 100).toFixed(2)
            )
          : 0,
    };
  });

  return {
    collegeName: college.name,
    totalInternships: rows.length,
    rows,
  };
};

// 4. College Summary Report
export const getCoordinatorCollegeSummaryReport = async (
  userId,
  filters = {}
) => {
  const college = await getCoordinatorCollege(userId);
  const students = await getStudents(college.id, filters);

  const studentIds = students.map((student) => student.id);

  const [
    batches,
    mentorAssignments,
    attendance,
  ] = await Promise.all([
    Batch.findAll({
      where: { collegeId: college.id },
      raw: true,
    }),
    getMentorAssignments(studentIds),
    getCollegeAttendance(studentIds, filters),
  ]);

  const mentorIds = [
    ...new Set(mentorAssignments.map((item) => item.mentorId)),
  ];

  const totalMentors = mentorIds.length;

  const internshipCount = batches.length
    ? await Internship.count({
        where: {
          batchId: {
            [Op.in]: batches.map((batch) => batch.id),
          },
        },
      })
    : 0;

  const activeStudents = students.filter(
    (student) => student.status === "ACTIVE"
  ).length;

  const attendanceSummary = getAttendanceSummary(attendance);

  const rows = [
    { metric: "College Name", value: college.name },
    { metric: "College Code", value: college.code },
    { metric: "City", value: college.city },
    { metric: "Total Students", value: students.length },
    { metric: "Active Students", value: activeStudents },
    { metric: "Total Mentors Assigned", value: totalMentors },
    { metric: "Total Batches", value: batches.length },
    { metric: "Total Internships", value: internshipCount },
    { metric: "Attendance Records", value: attendance.length },
    {
      metric: "Attendance Percentage",
      value: `${attendanceSummary.attendancePercentage}%`,
    },
  ];

  return {
    collegeName: college.name,
    totalStudents: students.length,
    activeStudents,
    totalMentors,
    totalBatches: batches.length,
    totalInternships: internshipCount,
    attendanceSummary,
    rows,
  };
};
