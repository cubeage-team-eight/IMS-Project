
import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "../utils/constants";

export const hrService = {
  // Colleges
  createCollege: async (data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.COLLEGES, data);
    return response.data;
  },
  inviteCollegeCoordinators: async (collegeId, emails) => {
    const response = await axiosInstance.post(
      API_ENDPOINTS.HR.COLLEGE_COORDINATOR_INVITATIONS(collegeId),
      { emails }
    );
    return response.data;
  },
  getAllColleges: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.COLLEGES);
    return response.data;
  },
  getCollegeById: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.COLLEGE_BY_ID(id));
    return response.data;
  },
  updateCollege: async (id, data) => {
    const response = await axiosInstance.put(API_ENDPOINTS.HR.COLLEGE_BY_ID(id), data);
    return response.data;
  },
  deleteCollege: async (id) => {
    const response = await axiosInstance.delete(API_ENDPOINTS.HR.COLLEGE_BY_ID(id));
    return response.data;
  },

  // Batches
  createBatch: async (data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.BATCHES, data);
    return response.data;
  },
  getAllBatches: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.BATCHES);
    return response.data;
  },
  getBatchById: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.BATCH_BY_ID(id));
    return response.data;
  },
  getBatchAttendanceSheetLinks: async (id) => {
    const response = await axiosInstance.get(
      API_ENDPOINTS.HR.BATCH_ATTENDANCE_SHEETS(id)
    );
    return response.data;
  },
  updateBatch: async (id, data) => {
    const response = await axiosInstance.put(API_ENDPOINTS.HR.BATCH_BY_ID(id), data);
    return response.data;
  },
  deleteBatch: async (id) => {
    const response = await axiosInstance.delete(API_ENDPOINTS.HR.BATCH_BY_ID(id));
    return response.data;
  },
  assignStudentToBatch: async (batchId, studentId) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.BATCH_ASSIGN_STUDENT, {
      batchId,
      studentId,
    });
    return response.data;
  },

    // Get students not assigned to any batch
  getUnassignedStudents: async () => {
    const response = await axiosInstance.get(
      API_ENDPOINTS.HR.BATCH_UNASSIGNED_STUDENTS
    );
    return response.data;
  },

  // Bulk assign students to a batch
  assignStudentsToBatch: async (batchId, studentIds) => {
    const response = await axiosInstance.post(
      API_ENDPOINTS.HR.BATCH_ASSIGN_STUDENTS(batchId),
      { studentIds }
    );
    return response.data;
  },

    // Holiday Management
  getAllHolidays: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.HOLIDAYS);
    return response.data;
  },
  createHoliday: async (data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.HOLIDAYS, data);
    return response.data;
  },
  updateHoliday: async (id, data) => {
    const response = await axiosInstance.put(API_ENDPOINTS.HR.HOLIDAY_BY_ID(id), data);
    return response.data;
  },
  deleteHoliday: async (id) => {
    const response = await axiosInstance.delete(API_ENDPOINTS.HR.HOLIDAY_BY_ID(id));
    return response.data;
  },

  // Monthly Attendance Register
  getMonthlyAttendanceRegister: async (params) => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.ATTENDANCE_REGISTER, {
      params,
    });
    return response.data;
  },
  // Students
  createStudent: async (data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.STUDENTS, data);
    return response.data;
  },
  getAllStudents: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.STUDENTS);
    return response.data;
  },
  getStudentById: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.STUDENT_BY_ID(id));
    return response.data;
  },
  approveStudent: async (id) => {
    const response = await axiosInstance.patch(
      `${API_ENDPOINTS.HR.STUDENT_BY_ID(id)}/approve`
    );
    return response.data;
  },
  updateStudent: async (id, data) => {
    const response = await axiosInstance.put(API_ENDPOINTS.HR.STUDENT_BY_ID(id), data);
    return response.data;
  },
  deleteStudent: async (id) => {
    const response = await axiosInstance.delete(API_ENDPOINTS.HR.STUDENT_BY_ID(id));
    return response.data;
  },

  // Mentors
  createMentor: async (data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.MENTORS, data);
    return response.data;
  },
  getAllMentors: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.MENTORS);
    return response.data;
  },
  getMentorById: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.MENTOR_BY_ID(id));
    return response.data;
  },
  updateMentor: async (id, data) => {
    const response = await axiosInstance.put(API_ENDPOINTS.HR.MENTOR_BY_ID(id), data);
    return response.data;
  },
  deleteMentor: async (id) => {
    const response = await axiosInstance.delete(
      API_ENDPOINTS.HR.MENTOR_BY_ID(id)
    );
    return response.data;
  },

  // Certificates
  getAllCertificates: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.CERTIFICATES);
    return response.data;
  },
  uploadCertificate: async (formData) => {
    const response = await axiosInstance.post(
      API_ENDPOINTS.HR.CERTIFICATE_UPLOAD,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return response.data;
  },
  deleteCertificate: async (id) => {
    const response = await axiosInstance.delete(
      `${API_ENDPOINTS.HR.CERTIFICATES}/${id}`
    );
    return response.data;
  },

  // Mentor Student Assignment
  assignStudentToMentor: async (mentorId, studentId) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.MENTOR_ASSIGN_STUDENT, {
      mentorId,
      studentId,
    });
    return response.data;
  },

  // Projects
  createProject: async (data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.PROJECTS, data);
    return response.data;
  },
  getAllProjects: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.PROJECTS);
    return response.data;
  },
  getProjectById: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.HR.PROJECT_BY_ID(id));
    return response.data;
  },
  updateProject: async (id, data) => {
    const response = await axiosInstance.put(API_ENDPOINTS.HR.PROJECT_BY_ID(id), data);
    return response.data;
  },
  deleteProject: async (id) => {
    const response = await axiosInstance.delete(API_ENDPOINTS.HR.PROJECT_BY_ID(id));
    return response.data;
  },

  permanentlyDeleteProject: async (id) => {
    const response = await axiosInstance.delete(
      `${API_ENDPOINTS.HR.PROJECT_BY_ID(id)}/permanent`
    );
    return response.data;
  },

  assignToProject: async (projectId, students = [], mentors = []) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.PROJECT_ASSIGN, {
      projectId,
      students,
      mentors,
    });
    return response.data;
  },
  unassignFromProject: async (projectId, students = [], mentors = []) => {
    const response = await axiosInstance.post(API_ENDPOINTS.HR.PROJECT_UNASSIGN, {
      projectId,
      students,
      mentors,
    });
    return response.data;
  },
};
