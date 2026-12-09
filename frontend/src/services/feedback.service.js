import axiosInstance from "./axiosInstance";

const feedbackService = {
  getMyInternships: async () => {
    const response = await axiosInstance.get(
      "/student/feedback/internships"
    );
    return response.data;
  },

  submitFeedback: async (data) => {
    const response = await axiosInstance.post(
      "/student/feedback",
      data
    );
    return response.data;
  },

  getMyFeedback: async () => {
    const response = await axiosInstance.get("/student/feedback");
    return response.data;
  },
};

export default feedbackService;