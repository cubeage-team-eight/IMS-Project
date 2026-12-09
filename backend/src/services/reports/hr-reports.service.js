
import { Op } from "sequelize";

import {
  Student,
  College,
  Mentor,
  MentorStudent,
  Attendance,
  PerformanceEvaluation,
  Leave,
  Certificate,
  User,
  Batch,
  StudentFeedback,
} from "../../models/index.js";

const buildDateFilter = (filters = {}) => {
  const dateFilter = {};

  if (filters.startDate || filters.endDate) {
    dateFilter[Op.between] = [
      filters.startDate || "2000-01-01",
      filters.endDate || "2999-12-31",
    ];
  }

  return dateFilter;
};

const getStudentIds = async (filters = {}) => {
  const where = {};

  if (filters.collegeId) where.collegeId = filters.collegeId;
  if (filters.status) where.status = filters.status;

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
    attributes: [
      "id",
      "userId",
      "collegeId",
      "enrollmentNumber",
      "firstName",
      "lastName",
      "email",
      "phone",
      "course",
      "branch",
      "semester",
      "status",
      "joiningDate",
      "createdAt",
    ],
    raw: true,
  });
};

const getCollegeMap = async () => {
  const colleges = await College.findAll({ raw: true });
  return new Map(colleges.map((college) => [college.id, college]));
};

const getMentorMap = async () => {
  const mentors = await Mentor.findAll({ raw: true });
  return new Map(mentors.map((mentor) => [mentor.id, mentor]));
};

const getAttendanceStats = (records = []) => {
  const present = records.filter((item) => item.status === "PRESENT").length;
  const halfDay = records.filter((item) => item.status === "HALF_DAY").length;
  const absent = records.filter((item) => item.status === "ABSENT").length;

  const percentage =
    records.length > 0
      ? Number((((present + halfDay * 0.5) / records.length) * 100).toFixed(2))
      : 0;

  return {
    totalRecords: records.length,
    present,
    halfDay,
    absent,
    attendancePercentage: percentage,
  };
};

const getActiveMentorAssignments = async (studentIds = []) => {
  if (!studentIds.length) return [];

  return MentorStudent.findAll({
    where: {
      studentId: { [Op.in]: studentIds },
      status: "ACTIVE",
    },
    raw: true,
  });
};

const getAttendanceRecords = async (studentIds, filters = {}) => {
  if (!studentIds.length) return [];

  const where = {
    studentId: { [Op.in]: studentIds },
  };

  const dateFilter = buildDateFilter(filters);

  if (Object.keys(dateFilter).length) {
    where.date = dateFilter;
  }

  if (filters.attendanceStatus) {
    where.status = filters.attendanceStatus;
  }

  return Attendance.findAll({
    where,
    order: [["date", "DESC"]],
    raw: true,
  });
};

// 1. Attendance Report
export const getAttendanceReport = async (filters = {}) => {
  const students = await getStudentIds(filters);
  const studentIds = students.map((student) => student.id);

  const [attendance, collegeMap] = await Promise.all([
    getAttendanceRecords(studentIds, filters),
    getCollegeMap(),
  ]);

  const studentMap = new Map(students.map((student) => [student.id, student]));

  const rows = attendance.map((record) => {
    const student = studentMap.get(record.studentId);
    const college = student
      ? collegeMap.get(student.collegeId)
      : null;

    return {
      date: record.date,
      enrollmentNumber: student?.enrollmentNumber,
      studentName: student
        ? `${student.firstName} ${student.lastName || ""}`.trim()
        : "-",
      email: student?.email,
      collegeName: college?.name || "-",
      branch: student?.branch,
      checkInTime: record.checkInTime,
      checkOutTime: record.checkOutTime,
      status: record.status,
      attendanceMethod: record.attendanceMethod,
    };
  });

  return {
    summary: getAttendanceStats(attendance),
    totalStudents: students.length,
    rows,
  };
};

// 2. Student Report
export const getStudentReport = async (filters = {}) => {
  const students = await getStudentIds(filters);
  const studentIds = students.map((student) => student.id);

  const [attendance, evaluations, assignments, collegeMap] =
    await Promise.all([
      getAttendanceRecords(studentIds, filters),
      studentIds.length
        ? PerformanceEvaluation.findAll({
            where: { studentId: { [Op.in]: studentIds } },
            order: [["createdAt", "DESC"]],
            raw: true,
          })
        : [],
      getActiveMentorAssignments(studentIds),
      getCollegeMap(),
    ]);

  const mentorMap = await getMentorMap();

  const attendanceByStudent = new Map();
  attendance.forEach((record) => {
    if (!attendanceByStudent.has(record.studentId)) {
      attendanceByStudent.set(record.studentId, []);
    }
    attendanceByStudent.get(record.studentId).push(record);
  });

  const evaluationByStudent = new Map();
  evaluations.forEach((evaluation) => {
    if (!evaluationByStudent.has(evaluation.studentId)) {
      evaluationByStudent.set(evaluation.studentId, []);
    }
    evaluationByStudent.get(evaluation.studentId).push(evaluation);
  });

  const mentorByStudent = new Map();
  assignments.forEach((assignment) => {
    if (!mentorByStudent.has(assignment.studentId)) {
      mentorByStudent.set(assignment.studentId, []);
    }

    const mentor = mentorMap.get(assignment.mentorId);

    if (mentor) {
      mentorByStudent.get(assignment.studentId).push(
        `${mentor.firstName} ${mentor.lastName || ""}`.trim()
      );
    }
  });

  const rows = students.map((student) => {
    const college = collegeMap.get(student.collegeId);
    const studentAttendance = attendanceByStudent.get(student.id) || [];
    const studentEvaluations =
      evaluationByStudent.get(student.id) || [];

    const finalEvaluations = studentEvaluations.filter(
      (evaluation) => evaluation.isFinal
    );

    const latestEvaluation = studentEvaluations[0];

    return {
      enrollmentNumber: student.enrollmentNumber,
      studentName: `${student.firstName} ${student.lastName || ""}`.trim(),
      email: student.email,
      phone: student.phone,
      collegeName: college?.name || "-",
      course: student.course,
      branch: student.branch,
      semester: student.semester,
      status: student.status,
      joiningDate: student.joiningDate,
      mentorNames: (mentorByStudent.get(student.id) || []).join(", "),
      attendancePercentage: getAttendanceStats(studentAttendance)
        .attendancePercentage,
      evaluationCount: studentEvaluations.length,
      finalEvaluationCount: finalEvaluations.length,
      latestOverallRating: latestEvaluation?.overallRating ?? "-",
    };
  });

  return {
    totalStudents: students.length,
    rows,
  };
};

// 3. Mentor Report
export const getMentorReport = async () => {
  const [mentors, assignments, evaluations] = await Promise.all([
    Mentor.findAll({ order: [["createdAt", "DESC"]], raw: true }),
    MentorStudent.findAll({
      where: { status: "ACTIVE" },
      raw: true,
    }),
    PerformanceEvaluation.findAll({ raw: true }),
  ]);

  const students = await Student.findAll({
    attributes: ["id", "firstName", "lastName", "email"],
    raw: true,
  });

  const studentMap = new Map(students.map((student) => [student.id, student]));

  const rows = mentors.map((mentor) => {
    const mentorAssignments = assignments.filter(
      (assignment) => assignment.mentorId === mentor.id
    );

    const mentorEvaluations = evaluations.filter(
      (evaluation) => evaluation.mentorId === mentor.id
    );

    const finalEvaluations = mentorEvaluations.filter(
      (evaluation) => evaluation.isFinal
    );

    return {
      employeeId: mentor.employeeId,
      mentorName: `${mentor.firstName} ${mentor.lastName || ""}`.trim(),
      email: mentor.email,
      phone: mentor.phone,
      designation: mentor.designation,
      department: mentor.department,
      specialization: mentor.specialization,
      status: mentor.status,
      maxStudentCapacity: mentor.maxStudentCapacity,
      assignedStudents: mentorAssignments.length,
      studentNames: mentorAssignments
        .map((assignment) => studentMap.get(assignment.studentId))
        .filter(Boolean)
        .map((student) => `${student.firstName} ${student.lastName || ""}`.trim())
        .join(", "),
      totalEvaluations: mentorEvaluations.length,
      finalEvaluations: finalEvaluations.length,
    };
  });

  return {
    totalMentors: mentors.length,
    rows,
  };
};

// 4. College Report
export const getCollegeReport = async () => {
  const [colleges, students, mentors, assignments, attendance, certificates] =
    await Promise.all([
      College.findAll({ order: [["name", "ASC"]], raw: true }),
      Student.findAll({ raw: true }),
      Mentor.findAll({ raw: true }),
      MentorStudent.findAll({ where: { status: "ACTIVE" }, raw: true }),
      Attendance.findAll({ raw: true }),
      Certificate.findAll({ raw: true }),
    ]);

  const rows = colleges.map((college) => {
    const collegeStudents = students.filter(
      (student) => student.collegeId === college.id
    );

    const collegeStudentIds = new Set(
      collegeStudents.map((student) => student.id)
    );

    const collegeAttendance = attendance.filter((record) =>
      collegeStudentIds.has(record.studentId)
    );

    const collegeMentorIds = new Set(
      assignments
        .filter((assignment) => collegeStudentIds.has(assignment.studentId))
        .map((assignment) => assignment.mentorId)
    );

    const collegeCertificates = certificates.filter((certificate) =>
      collegeStudentIds.has(certificate.studentId)
    );

    return {
      collegeName: college.name,
      collegeCode: college.code,
      city: college.city,
      state: college.state,
      isActive: college.isActive,
      totalStudents: collegeStudents.length,
      activeStudents: collegeStudents.filter(
        (student) => student.status === "ACTIVE"
      ).length,
      totalMentors: collegeMentorIds.size,
      attendancePercentage:
        getAttendanceStats(collegeAttendance).attendancePercentage,
      totalAttendanceRecords: collegeAttendance.length,
      issuedCertificates: collegeCertificates.filter(
        (certificate) => certificate.status === "ISSUED"
      ).length,
      revokedCertificates: collegeCertificates.filter(
        (certificate) => certificate.status === "REVOKED"
      ).length,
    };
  });

  return {
    totalColleges: colleges.length,
    rows,
  };
};

// 5. Leave Report
export const getLeaveReport = async (filters = {}) => {
  const students = await getStudentIds(filters);
  const studentByUserId = new Map(
    students
      .filter((student) => student.userId)
      .map((student) => [student.userId, student])
  );

  const users = await User.findAll({
    attributes: ["id", "name", "email"],
    raw: true,
  });

  const userMap = new Map(users.map((user) => [user.id, user]));

  const where = {};

  if (filters.status) where.status = filters.status;
  if (filters.leaveType) where.leaveType = filters.leaveType;

  const dateFilter = buildDateFilter(filters);

  if (Object.keys(dateFilter).length) {
    where.startDate = dateFilter;
  }

  const leaves = await Leave.findAll({
    where,
    order: [["createdAt", "DESC"]],
    raw: true,
  });

  const rows = leaves
    .filter((leave) => studentByUserId.has(leave.userId))
    .map((leave) => {
      const student = studentByUserId.get(leave.userId);
      const user = userMap.get(leave.userId);

      return {
        studentName: `${student.firstName} ${student.lastName || ""}`.trim(),
        enrollmentNumber: student.enrollmentNumber,
        email: user?.email || student.email,
        leaveType: leave.leaveType,
        startDate: leave.startDate,
        endDate: leave.endDate,
        reason: leave.reason,
        status: leave.status,
        approvedAt: leave.approvedAt,
        rejectionReason: leave.rejectionReason,
      };
    });

  return {
    totalLeaves: rows.length,
    pending: rows.filter((row) => row.status === "PENDING").length,
    approved: rows.filter((row) => row.status === "APPROVED").length,
    rejected: rows.filter((row) => row.status === "REJECTED").length,
    rows,
  };
};

// 6. Performance Report
export const getPerformanceReport = async (filters = {}) => {
  const students = await getStudentIds(filters);
  const studentMap = new Map(students.map((student) => [student.id, student]));

  const [evaluations, mentorMap, collegeMap] = await Promise.all([
    PerformanceEvaluation.findAll({
      where: {
        studentId: { [Op.in]: students.map((student) => student.id) },
      },
      order: [["createdAt", "DESC"]],
      raw: true,
    }),
    getMentorMap(),
    getCollegeMap(),
  ]);

  const parseFeedback = (remarks = "") => {
    const getValue = (label, nextLabel) => {
      const start = remarks.indexOf(`${label}:`);

      if (start === -1) return "";

      const valueStart = start + label.length + 1;
      const end = nextLabel
        ? remarks.indexOf(`\n\n${nextLabel}:`, valueStart)
        : -1;

      return remarks
        .slice(valueStart, end === -1 ? undefined : end)
        .trim();
    };

    return {
      recommendation: getValue("Recommendation", "Performance Summary"),
      performanceSummary: getValue(
        "Performance Summary",
        "Technical Proficiency"
      ),
      technicalProficiency: getValue("Technical Proficiency"),
    };
  };

  const rows = evaluations.map((evaluation) => {
    const student = studentMap.get(evaluation.studentId);
    const mentor = mentorMap.get(evaluation.mentorId);
    const college = student ? collegeMap.get(student.collegeId) : null;

    return {
      studentName: student
        ? `${student.firstName} ${student.lastName || ""}`.trim()
        : "-",
      enrollmentNumber: student?.enrollmentNumber,
      collegeName: college?.name || "-",
      mentorName: mentor
        ? `${mentor.firstName} ${mentor.lastName || ""}`.trim()
        : "-",
      technicalSkills: evaluation.technicalSkills,
      communicationSkills: evaluation.communicationSkills,
      punctuality: evaluation.punctuality,
      teamwork: evaluation.teamwork,
      overallRating: evaluation.overallRating,
      isFinal: evaluation.isFinal,
      remarks: evaluation.remarks
        ?.split("\n\nRecommendation:")[0]
        .trim() || "",
      recommendation: parseFeedback(evaluation.remarks).recommendation,
      performanceSummary: parseFeedback(evaluation.remarks).performanceSummary,
      technicalProficiency: parseFeedback(evaluation.remarks).technicalProficiency,
      evaluatedAt: evaluation.createdAt,
    };
  });

  return {
    totalEvaluations: rows.length,
    finalEvaluations: rows.filter((row) => row.isFinal).length,
    draftEvaluations: rows.filter((row) => !row.isFinal).length,
    rows,
  };
};

// 7. Certificate Report
export const getCertificateReport = async (filters = {}) => {
  const students = await getStudentIds(filters);
  const studentMap = new Map(students.map((student) => [student.id, student]));

  const [certificates, mentorMap, collegeMap] = await Promise.all([
    Certificate.findAll({
      where: {
        studentId: { [Op.in]: students.map((student) => student.id) },
      },
      order: [["issueDate", "DESC"]],
      raw: true,
    }),
    getMentorMap(),
    getCollegeMap(),
  ]);

  const rows = certificates.map((certificate) => {
    const student = studentMap.get(certificate.studentId);
    const mentor = mentorMap.get(certificate.mentorId);
    const college = student ? collegeMap.get(student.collegeId) : null;

    return {
      certificateNumber: certificate.certificateNumber,
      studentName: student
        ? `${student.firstName} ${student.lastName || ""}`.trim()
        : "-",
      enrollmentNumber: student?.enrollmentNumber,
      collegeName: college?.name || "-",
      mentorName: mentor
        ? `${mentor.firstName} ${mentor.lastName || ""}`.trim()
        : "-",
      type: certificate.type,
      source: certificate.source,
      status: certificate.status,
      issueDate: certificate.issueDate,
    };
  });

  return {
    totalCertificates: certificates.length,
    issued: rows.filter((row) => row.status === "ISSUED").length,
    revoked: rows.filter((row) => row.status === "REVOKED").length,
    rows,
  };
};

// =========================
// STUDENT FEEDBACK REPORTS
// =========================

const getFeedbackRelatedData = async (feedbackRecords) => {
  const studentIds = [...new Set(feedbackRecords.map((item) => item.studentId))];
  const batchIds = [...new Set(feedbackRecords.map((item) => item.batchId))];
  const mentorIds = [
    ...new Set(feedbackRecords.map((item) => item.mentorId).filter(Boolean)),
  ];

  const [students, batches, mentors] = await Promise.all([
    studentIds.length
      ? Student.findAll({
          where: { id: { [Op.in]: studentIds } },
          raw: true,
        })
      : [],
    batchIds.length
      ? Batch.findAll({
          where: { id: { [Op.in]: batchIds } },
          raw: true,
        })
      : [],
    mentorIds.length
      ? Mentor.findAll({
          where: { id: { [Op.in]: mentorIds } },
          raw: true,
        })
      : [],
  ]);

  return {
    studentMap: new Map(students.map((item) => [item.id, item])),
    batchMap: new Map(batches.map((item) => [item.id, item])),
    mentorMap: new Map(mentors.map((item) => [item.id, item])),
  };
};

const mapFeedbackStudentDetails = (feedback, maps) => {
  const student = maps.studentMap.get(feedback.studentId);
  const batch = maps.batchMap.get(feedback.batchId);
  const mentor = maps.mentorMap.get(feedback.mentorId);

  return {
    studentName: student
      ? `${student.firstName} ${student.lastName || ""}`.trim()
      : "-",
    enrollmentNumber: student?.enrollmentNumber || "-",
    studentEmail: student?.email || "-",
    batchName: batch?.name || "-",
    mentorName: mentor
      ? `${mentor.firstName} ${mentor.lastName || ""}`.trim()
      : "-",
    submittedAt: feedback.createdAt,
  };
};

// 8. Mentor Feedback Report
export const getMentorFeedbackReport = async (filters = {}) => {
  const type = filters.type || "all";

  // Mentors who have not received any submitted mentor feedback
  if (type === "no-feedback") {
    const [mentors, feedback] = await Promise.all([
      Mentor.findAll({
        order: [["firstName", "ASC"]],
        raw: true,
      }),
      StudentFeedback.findAll({
        where: { mentorId: { [Op.not]: null } },
        attributes: ["mentorId"],
        raw: true,
      }),
    ]);

    const submittedMentorIds = new Set(
      feedback.map((item) => item.mentorId)
    );

    const rows = mentors
      .filter((mentor) => !submittedMentorIds.has(mentor.id))
      .map((mentor) => ({
        mentorName: `${mentor.firstName} ${mentor.lastName || ""}`.trim(),
        email: mentor.email || "-",
        employeeId: mentor.employeeId || "-",
        feedbackCount: 0,
      }));

    return { rows };
  }

  const where = {
    mentorId: { [Op.not]: null },
  };

  if (type === "individual") {
    if (!filters.mentorId) {
      throw new Error("Mentor ID is required for an individual report");
    }

    where.mentorId = filters.mentorId;
  } else if (type !== "all") {
    throw new Error("Invalid mentor feedback report type");
  }

  const feedbackRecords = await StudentFeedback.findAll({
    where,
    order: [["mentorId", "ASC"], ["createdAt", "DESC"]],
    raw: true,
  });

  const maps = await getFeedbackRelatedData(feedbackRecords);

  const rows = feedbackRecords.map((feedback) => ({
    mentorId: feedback.mentorId,
    ...mapFeedbackStudentDetails(feedback, maps),
    mentorCommunication: feedback.mentorCommunication,
    mentorGuidance: feedback.mentorGuidance,
    mentorAvailability: feedback.mentorAvailability,
    mentorTechnicalSupport: feedback.mentorTechnicalSupport,
    mentorExperience: feedback.mentorExperience || "-",
    mentorSuggestions: feedback.mentorSuggestions || "-",
  }));

  return { rows };
};

// 9. Company Feedback Report
export const getCompanyFeedbackReport = async () => {
  const feedbackRecords = await StudentFeedback.findAll({
    order: [["createdAt", "DESC"]],
    raw: true,
  });

  const maps = await getFeedbackRelatedData(feedbackRecords);

  const rows = feedbackRecords.map((feedback) => ({
    ...mapFeedbackStudentDetails(feedback, maps),
    companyEnvironment: feedback.companyEnvironment,
    companyLearning: feedback.companyLearning,
    companyTaskAllocation: feedback.companyTaskAllocation,
    companyCollaboration: feedback.companyCollaboration,
    companyExperience: feedback.companyExperience || "-",
    companySuggestions: feedback.companySuggestions || "-",
  }));

  return { rows };
};
