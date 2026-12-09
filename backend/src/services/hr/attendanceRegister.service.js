import { Op } from "sequelize";
import {
  Attendance,
  Batch,
  BatchStudent,
  Holiday,
  QRSession,
  Student,
} from "../../models/index.js";

const getIndiaToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const getMonthRange = (year, month) => {
  const y = Number(year);
  const m = Number(month);

  if (!Number.isInteger(y) || y < 2000 || y > 2100) {
    throw new Error("Valid year is required");
  }

  if (!Number.isInteger(m) || m < 1 || m > 12) {
    throw new Error("Month must be between 1 and 12");
  }

  const monthText = String(m).padStart(2, "0");
  const startDate = `${y}-${monthText}-01`;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const endDate = `${y}-${monthText}-${String(lastDay).padStart(2, "0")}`;

  return {
    startDate,
    endDate,
    days: lastDay,
  };
};

const addDays = (date, days) => {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};

const getDateInIndia = (value) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));

const attendanceRegisterService = {
  async getMonthlyRegister({ batchId, year, month }) {
    if (!batchId) {
      throw new Error("Batch ID is required");
    }

    const range = getMonthRange(year, month);
    const today = getIndiaToday();

    const batch = await Batch.findByPk(batchId, {
      attributes: ["id", "name", "startDate", "endDate"],
    });

    if (!batch) {
      throw new Error("Batch not found");
    }

    const assignments = await BatchStudent.findAll({
      where: { batchId },
      include: [
        {
          model: Student,
          as: "student",
          required: true,
          attributes: [
            "id",
            "firstName",
            "lastName",
            "enrollmentNumber",
            "email",
            "joiningDate",
            "status",
          ],
          where: { status: "ACTIVE" },
        },
      ],
      order: [[{ model: Student, as: "student" }, "firstName", "ASC"]],
    });

    const holidays = await Holiday.findAll({
      where: {
        date: { [Op.between]: [range.startDate, range.endDate] },
        [Op.or]: [{ batchId: null }, { batchId }],
      },
      attributes: ["id", "name", "date", "batchId"],
    });

    const sessions = await QRSession.findAll({
      where: {
        batchId,
        sessionType: { [Op.in]: ["MORNING", "EVENING"] },
        createdAt: {
          [Op.gte]: new Date(`${range.startDate}T00:00:00+05:30`),
          [Op.lt]: new Date(`${addDays(range.endDate, 1)}T00:00:00+05:30`),
        },
      },
      attributes: ["id", "sessionType", "createdAt"],
    });

    const attendance = await Attendance.findAll({
      where: {
        attendanceMethod: "QR",
        qrSessionId: { [Op.ne]: null },
        date: { [Op.between]: [range.startDate, range.endDate] },
        status: "PRESENT",
      },
      include: [
        {
          model: QRSession,
          as: "qrSession",
          required: true,
          where: {
            batchId,
            sessionType: { [Op.in]: ["MORNING", "EVENING"] },
          },
          attributes: [],
        },
      ],
      attributes: ["studentId", "date", "qrSessionId"],
    });

    const holidayMap = new Map();

    for (const holiday of holidays) {
      const key = holiday.date;
      if (!holidayMap.has(key)) holidayMap.set(key, holiday);
    }

    const sessionMap = new Set(
      sessions.map(
        (session) =>
          `${getDateInIndia(session.createdAt)}|${session.sessionType}`
      )
    );
const attendanceByStudentDateType = new Set();

    for (const record of attendance) {
      const session = sessions.find((item) => item.id === record.qrSessionId);
      if (!session) continue;

      attendanceByStudentDateType.add(
        `${record.studentId}|${record.date}|${session.sessionType}`
      );
    }

    const registerStudents = assignments.map((assignment) => {
      const student = assignment.student;
      const assignedDate = getDateInIndia(assignment.assignedAt);
      const joiningDate = student.joiningDate || assignedDate;

      const eligibleFrom = [
        batch.startDate,
        assignedDate,
        joiningDate,
      ].reduce((latest, date) => (date > latest ? date : latest));

      const eligibleUntil = batch.endDate || range.endDate;

      const days = [];

      for (let day = 1; day <= range.days; day += 1) {
        const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const holiday = holidayMap.get(date);

        const eligible =
          date >= eligibleFrom &&
          date <= eligibleUntil;

        const getStatus = (type) => {
          if (!eligible) return "";
          if (holiday) return "H";
          if (date > today) return "";
          if (!sessionMap.has(`${date}|${type}`)) return "";

          return attendanceByStudentDateType.has(
            `${student.id}|${date}|${type}`
          )
            ? "P"
            : "A";
        };

        days.push({
          date,
          morning: getStatus("MORNING"),
          evening: getStatus("EVENING"),
          holiday: holiday
            ? { id: holiday.id, name: holiday.name }
            : null,
        });
      }

      return {
        studentId: student.id,
        name: [student.firstName, student.lastName]
          .filter(Boolean)
          .join(" "),
        enrollmentNumber: student.enrollmentNumber,
        email: student.email,
        days,
        totals: {
          morningPresent: days.filter((day) => day.morning === "P").length,
          morningAbsent: days.filter((day) => day.morning === "A").length,
          eveningPresent: days.filter((day) => day.evening === "P").length,
          eveningAbsent: days.filter((day) => day.evening === "A").length,
          holidays: days.filter((day) => day.morning === "H").length,
        },
      };
    });

    const dailyTotals = Array.from({ length: range.days }, (_, index) => {
      const date = addDays(range.startDate, index);
      const dayRecords = registerStudents.flatMap((student) =>
        student.days.filter((day) => day.date === date)
      );

      return {
        date,
        morning: {
          present: dayRecords.filter((day) => day.morning === "P").length,
          absent: dayRecords.filter((day) => day.morning === "A").length,
        },
        evening: {
          present: dayRecords.filter((day) => day.evening === "P").length,
          absent: dayRecords.filter((day) => day.evening === "A").length,
        },
      };
    });

    return {
      batch: {
        id: batch.id,
        name: batch.name,
        startDate: batch.startDate,
        endDate: batch.endDate,
      },
      month: Number(month),
      year: Number(year),
      daysInMonth: range.days,
      students: registerStudents,
      dailyTotals,
    };
  },
};

export default attendanceRegisterService;



