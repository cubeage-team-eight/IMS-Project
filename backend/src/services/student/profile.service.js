// import Student from "../../models/student/Student.js";

// const profileService = {
//   // Get logged-in student's profile
//   getProfile: async (userId) => {
//     const student = await Student.findOne({
//       where: { userId },
//     });

//     if (!student) {
//       throw new Error("Student profile not found");
//     }

//     return student;
//   },

//   // Update logged-in student's profile
//   updateProfile: async (userId, data) => {
//     const student = await Student.findOne({
//       where: { userId },
//     });

//     if (!student) {
//       throw new Error("Student profile not found");
//     }

//     const allowedFields = [
//       "firstName",
//       "lastName",
//       "email",
//       "phone",
//       "course",
//       "branch",
//       "semester",
//     ];

//     const updateData = {};

//     allowedFields.forEach((field) => {
//       if (data[field] !== undefined) {
//         updateData[field] = data[field];
//       }
//     });

//     await student.update(updateData);

//     return student;
//   },
// };

// export default profileService;

import Student from "../../models/student/Student.js";
import BatchStudent from "../../models/BatchStudent.js";
import Batch from "../../models/Batch.js";
import Mentor from "../../models/mentor/mentor.js";

const profileService = {
  // Get logged-in student's profile with batch and mentor
  getProfile: async (userId) => {
    const student = await Student.findOne({
      where: { userId },
      include: [
        {
          model: BatchStudent,
          as: "batchAssignments",
          required: false,
          include: [
            {
              model: Batch,
              as: "batch",
              required: false,
              include: [
                {
                  model: Mentor,
                  as: "mentor",
                  required: false,
                  attributes: ["id", "firstName", "lastName"],
                },
              ],
            },
          ],
        },
      ],
    });

    if (!student) {
      throw new Error("Student profile not found");
    }

    const studentData = student.toJSON();

    const batch = studentData.batchAssignments?.[0]?.batch;
    const mentor = batch?.mentor;

    return {
      ...studentData,
      batchName: batch?.name || null,
      mentorName: mentor
        ? [mentor.firstName, mentor.lastName].filter(Boolean).join(" ")
        : null,
    };
  },

  // Update logged-in student's profile
  updateProfile: async (userId, data) => {
    const student = await Student.findOne({
      where: { userId },
    });

    if (!student) {
      throw new Error("Student profile not found");
    }

    const allowedFields = [
      "firstName",
      "lastName",
      "email",
      "phone",
      "course",
      "branch",
      "semester",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      throw new Error("No valid fields provided for update");
    }

    await student.update(updateData);

    return student;
  },
};

export default profileService;
