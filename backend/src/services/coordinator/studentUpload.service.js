
import * as XLSX from "xlsx";
import { randomBytes } from "node:crypto";

import { sequelize } from "../../config/database.js";
import Student from "../../models/student/Student.js";
import CollegeCoordinator from "../../models/coordinator/CollegeCoordinator.js";
import { createUser } from "../user.service.js";

const STUDENT_ROLE_ID = "9faf25d3-8086-437d-b648-7c4ad0425949";

const getCoordinator = async (userId) => {
  const coordinator = await CollegeCoordinator.findOne({
    where: { userId },
  });

  if (!coordinator) {
    throw new Error("Coordinator profile not found");
  }

  return coordinator;
};

const bulkUploadStudents = async (userId, fileBuffer) => {
  const coordinator = await getCoordinator(userId);

  const workbook = XLSX.read(fileBuffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  const results = [];
  let created = 0;
  let failed = 0;

  for (const [index, row] of rows.entries()) {
    const rowNumber = index + 2;
    const transaction = await sequelize.transaction();

    try {
      const fullName = String(row["Full Name"] || "").trim();
      const rollNumber = String(row["Roll Number"] || "").trim();
      const email = String(row["Email"] || "").trim().toLowerCase();
      const mobile = String(row["Mobile"] || "").trim();
      const branch = String(row["Branch"] || "").trim();
      const semester = String(row["Semester"] || "").trim();
      const course = String(row["Course"] || "").trim();

      if (!fullName || !rollNumber || !email) {
        throw new Error(
          "Full Name, Roll Number and Email are required"
        );
      }

      const existingEnrollment = await Student.findOne({
        where: { enrollmentNumber: rollNumber },
        transaction,
      });

      if (existingEnrollment) {
        throw new Error(
          "A student with this roll number already exists"
        );
      }

      const nameParts = fullName.split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ");

      // Generate a secure random initial password.
      // A new temporary password will be generated and emailed
      // when HR approves the student.
      const initialPassword = randomBytes(32).toString("base64url");

      // Create the student login account.
      const user = await createUser(
        {
          name: fullName,
          email,
          password: initialPassword,
          roleId: STUDENT_ROLE_ID,
        },
        { transaction }
      );

      // Keep the account inactive until student approval.
      await user.update(
        { isActive: false },
        { transaction }
      );

      // Create the student profile with a valid userId.
      await Student.create(
        {
          userId: user.id,
          collegeId: coordinator.collegeId,
          enrollmentNumber: rollNumber,
          firstName,
          lastName,
          email,
          phone: mobile,
          branch,
          semester,
          course,
          status: "PENDING",
        },
        { transaction }
      );

      await transaction.commit();

      created++;

      results.push({
        row: rowNumber,
        name: fullName,
        status: "created",
      });
    } catch (err) {
      if (!transaction.finished) {
        await transaction.rollback();
      }

      failed++;

      results.push({
        row: rowNumber,
        status: "failed",
        message: err.message,
      });
    }
  }

  return {
    totalRows: rows.length,
    created,
    failed,
    results,
  };
};

export default { bulkUploadStudents };
