import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "../utils/constants";

export const collegeCoordinatorInvitationService = {
  verifyInvitation: async (token, config) => {
    const response = await axiosInstance.post(
      API_ENDPOINTS.COLLEGE_COORDINATOR_INVITATIONS.VERIFY,
      { token },
      config
    );
    return response.data;
  },

  acceptInvitation: async (payload) => {
    const response = await axiosInstance.post(
      API_ENDPOINTS.COLLEGE_COORDINATOR_INVITATIONS.ACCEPT,
      payload
    );
    return response.data;
  },
};
