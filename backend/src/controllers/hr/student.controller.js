
import studentService from "../../services/student.service.js";
import { sendStudentCredentials } from "../../services/email.service.js";
import { AuditLog } from "../../models/index.js";

// Save activity log
const logActivity = async ({
  req,
  action,
  targetId,
  targetName,
  description,
  type,
}) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action,
      targetType: "Student",
      targetId: targetId || null,
      targetName: targetName || "Student",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// Create Student
export const createStudent = async (req, res, next) => {
  try {
    const student = await studentService.createStudent(req.body);

    await logActivity({
      req,
      action: "CREATE_STUDENT",
      targetId: student.id,
      targetName:
        `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
        student.email ||
        "Student",
      description: "Created a new student",
      type: "create",
    });

    try {
      await sendStudentCredentials({
        email: student.email,
        name: `${student.firstName} ${student.lastName || ""}`.trim(),
        password: req.body.password,
      });

      return res.status(201).json({
        success: true,
        message: "Student registered successfully and login credentials sent to email.",
        data: student,
      });
    } catch (emailError) {
      console.error(
        "Student created, but credentials email failed:",
        emailError.message
      );

      return res.status(201).json({
        success: true,
        message:
          "Student registered successfully, but credentials email could not be sent. Please check email configuration and retry.",
        data: student,
        emailSent: false,
      });
    }
  } catch (error) {
    console.error("Student Registration Error:", error.message);
    console.error("PostgreSQL Error:", error.parent?.message);
    console.error("Database Detail:", error.parent?.detail);
    console.error("Database Constraint:", error.parent?.constraint);
    console.error("Database Error Code:", error.parent?.code);
    next(error);
  }
};

// Approve Student
export const approveStudent = async (req, res, next) => {
  try {
    const result = await studentService.approveStudent(req.params.id);

    await logActivity({
      req,
      action: "APPROVE_STUDENT",
      targetId: result.student?.id || req.params.id,
      targetName:
        `${result.student?.firstName || ""} ${result.student?.lastName || ""}`.trim() ||
        result.email ||
        "Student",
      description: "Approved a student",
      type: "update",
    });

    // Send credentials only when a new login account was created.
    if (result.credentialsRequired) {
      try {
        await sendStudentCredentials({
          email: result.email,
          name: `${result.student.firstName} ${result.student.lastName || ""}`.trim(),
          password: result.password,
        });

        return res.status(200).json({
          success: true,
          message: "Student approved and login credentials sent successfully.",
        });
      } catch (emailError) {
        console.error("Student approved, but credentials email failed:", emailError);

        return res.status(200).json({
          success: true,
          message:
            "Student approved, but credentials email could not be sent. Please use the password reset workflow.",
        });
      }
    }

    // Existing login account: do not send another password.
    return res.status(200).json({
      success: true,
      message:
        "Student approved. Existing login account retained; no new credentials were sent.",
    });
  } catch (error) {
    next(error);
  }
};

// Get All Students
export const getAllStudents = async (req, res, next) => {
  try {
    const students = await studentService.getAllStudents();
    return res.status(200).json({
      success: true,
      message: "Students fetched successfully",
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

// Get Student By ID
export const getStudentById = async (req, res, next) => {
  try {
    const student = await studentService.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Student fetched successfully",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// Update Student
export const updateStudent = async (req, res, next) => {
  try {
    const student = await studentService.updateStudent(
      req.params.id,
      req.body
    );
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await logActivity({
      req,
      action: "UPDATE_STUDENT",
      targetId: student.id || req.params.id,
      targetName:
        `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
        student.email ||
        "Student",
      description: "Updated student details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Student
export const deleteStudent = async (req, res, next) => {
  try {
    const student = await studentService.deleteStudent(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await logActivity({
      req,
      action: "DELETE_STUDENT",
      targetId: req.params.id,
      targetName:
        `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
        student.email ||
        "Student",
      description: "Deleted a student",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

