
import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";

import certificateService from "../../services/certificate.service";
import { downloadFile } from "../../utils/downloadFile";

const Certificates = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const formatIssueDate = (date) => {
    if (!date) return "Pending";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(parsedDate);
  };

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await certificateService.getCollegeCertificates();

      setStudents(
        Array.isArray(response?.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load student certificates."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleDownload = async (document, documentName, studentName) => {
    if (!document?.certificateId || document.status !== "Ready") {
      return;
    }

    try {
      setDownloadingId(document.certificateId);
      setError("");

      const response =
        await certificateService.downloadCollegeCertificate(
          document.certificateId
        );

      const disposition = response.headers?.["content-disposition"];
      const match = disposition?.match(/filename="?([^"]+)"?/i);

      const fileName =
        match?.[1] ||
        `${studentName}-${documentName}.pdf`.replace(
          /[<>:"/\\|?*]/g,
          "_"
        );

      downloadFile(response, fileName);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to download ${documentName}.`
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const renderStatus = (status) => (
    <span
      className={`inline-flex rounded-full px-3 py-1 font-mono text-xs ${
        status === "Ready"
          ? "bg-[#cef6e4] text-[#087d5b]"
          : status === "Revoked"
            ? "bg-red-100 text-red-600"
            : "bg-[#fff0c4] text-[#9a5800]"
      }`}
    >
      {status || "Pending"}
    </span>
  );

  const renderDownloadButton = (student, document, documentName) => {
    const isReady =
      document?.status === "Ready" && !!document?.certificateId;

    const isDownloading =
      !!document?.certificateId &&
      downloadingId === document.certificateId;

    return (
      <button
        disabled={!isReady || isDownloading}
        onClick={() =>
          handleDownload(document, documentName, student.name)
        }
        className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
          isReady
            ? "bg-[#0cbd86] text-white hover:bg-[#09a978]"
            : "cursor-not-allowed bg-[#f2f5f8] text-[#b9c4d1]"
        }`}
      >
        <Download size={14} />
        {isDownloading ? "Downloading..." : "Download"}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#eef3f8] p-4 sm:p-6 lg:p-7">
      <h2 className="text-xl sm:text-[23px] font-semibold text-[#07172b]">
        Student Certificates
      </h2>

      <p className="mt-1 mb-6 sm:mb-7 text-sm sm:text-[16px] text-[#91a5c1]">
        Download completion certificates and internship documents
      </p>

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-[16px] border border-[#dce4ec] bg-white">
        <table className="w-full min-w-[1250px] border-collapse">
          <thead>
            <tr className="h-[52px] border-b border-[#dce4ec]">
              {[
                "STUDENT",
                "BATCH",
                "DOCUMENT",
                "CERTIFICATE NO.",
                "ISSUE DATE",
                "STATUS",
                "ACTION",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 text-left font-mono text-xs font-medium text-[#8ba0bd]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-sm text-[#8ba0bd]"
                >
                  Loading certificates...
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-sm text-[#8ba0bd]"
                >
                  No students found.
                </td>
              </tr>
            ) : (
              students.map((student) => {
                const documents = [
                  {
                    name: "Internship Letter",
                    data: student.internshipLetter,
                  },
                  {
                    name: "Offer Letter",
                    data: student.offerLetter,
                  },
                  {
                    name: "Completion Certificate",
                    data: student.completionCertificate,
                  },
                ];

                return (
                  <React.Fragment key={student.studentId}>
                    {documents.map((item, index) => (
                      <tr
                        key={item.name}
                        className={`border-b border-[#e5ebf1] transition-colors hover:bg-[#f9fbfd] ${
                          index === 0 ? "border-t-2 border-t-[#dce4ec]" : ""
                        }`}
                      >
                        {index === 0 && (
                          <>
                            <td
                              rowSpan={3}
                              className="px-5 py-5 align-middle font-semibold text-[#07172b]"
                            >
                              {student.name}
                            </td>

                            <td
                              rowSpan={3}
                              className="px-5 py-5 align-middle text-sm text-[#7189a8]"
                            >
                              {student.batch || "N/A"}
                            </td>
                          </>
                        )}

                        <td className="px-5 py-5 text-sm font-medium text-[#25364b]">
                          {item.name}
                        </td>

                        <td className="px-5 py-5 font-mono text-sm text-[#7189a8]">
                          {item.data?.certificateNumber || "—"}
                        </td>

                        <td className="px-5 py-5 whitespace-nowrap text-sm text-[#7189a8]">
                          {formatIssueDate(item.data?.issueDate)}
                        </td>

                        <td className="px-5 py-5">
                          {renderStatus(item.data?.status)}
                        </td>

                        <td className="px-5 py-5">
                          {renderDownloadButton(
                            student,
                            item.data,
                            item.name
                          )}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Certificates;
