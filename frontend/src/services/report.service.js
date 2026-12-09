
import axiosInstance from "./axiosInstance";

const reportEndpoints = {
  hr: {
    attendance: "hr/reports/attendance",
    student: "hr/reports/student",
    mentor: "hr/reports/mentor",
    college: "hr/reports/college",
    leave: "hr/reports/leave",
    performance: "hr/reports/performance",
    certificate: "hr/reports/certificate",
    mentorFeedback: "hr/reports/mentor-feedback",
    companyFeedback: "hr/reports/company-feedback",
  },
  coordinator: {
    attendance: "coordinator/reports/attendance",
    studentProgress: "coordinator/reports/student-progress",
    internshipCompletion: "coordinator/reports/internship-completion",
    collegeSummary: "coordinator/reports/college-summary",
  },
};

export const downloadReport = async (
  role,
  reportKey,
  format,
  params = {}
) => {
  const endpoint = reportEndpoints[role]?.[reportKey];

  if (!endpoint) {
    throw new Error("Invalid report selected.");
  }

  if (!["excel", "pdf"].includes(format)) {
    throw new Error("Unsupported report format.");
  }

  try {
    const apiFormat = format === "excel" ? "xlsx" : "pdf";

    const response = await axiosInstance.get(
      `/${endpoint}/${apiFormat}`,
      {
        responseType: "blob",
        params,
      }
    );

    const blob = new Blob([response.data], {
      type:
        format === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const contentDisposition =
      response.headers["content-disposition"];

    let filename = `${reportKey}.${apiFormat}`;

    if (contentDisposition) {
      const match = contentDisposition.match(
        /filename\*?=(?:UTF-8''|")?([^";]+)"?/i
      );

      if (match?.[1]) {
        filename = decodeURIComponent(match[1].trim());
      }
    }

    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(downloadUrl);

    return filename;
  } catch (error) {
    let message = "Report download failed. Please try again.";

    if (error.response?.data instanceof Blob) {
      try {
        const errorText = await error.response.data.text();
        const errorData = JSON.parse(errorText);
        message = errorData.message || message;
      } catch {
        // Keep the default error message.
      }
    } else {
      message =
        error.response?.data?.message ||
        error.message ||
        message;
    }

    throw new Error(message);
  }
};
