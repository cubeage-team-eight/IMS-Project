
import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "../utils/constants";

// Get certificates for coordinator's college
const getCollegeCertificates = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.COORDINATOR.CERTIFICATES
  );

  return response.data;
};

// Download certificate PDF
const downloadCollegeCertificate = async (certificateId) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.COORDINATOR.CERTIFICATE_DOWNLOAD(certificateId),
    {
      responseType: "blob",
    }
  );

  return response;
};

const certificateService = {
  getCollegeCertificates,
  downloadCollegeCertificate,
};

export default certificateService;
