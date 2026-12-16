
import React, { useEffect, useState } from "react";
import { Download, ChevronDown, FileText } from "lucide-react";

import certificateService from "../../services/certificate.service";
import { downloadFile } from "../../utils/downloadFile";

const Certificates = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const [expandedStudents, setExpandedStudents] = useState({});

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

  const toggleStudent = (studentId) => {
    setExpandedStudents((prev) => ({
      ...prev,
      [studentId]: !prev[studentId],
    }));
  };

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
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
        status === "Ready"
          ? "bg-emerald-50 text-emerald-700"
          : status === "Revoked"
            ? "bg-red-50 text-red-600"
            : "bg-amber-50 text-amber-700"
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
        type="button"
        disabled={!isReady || isDownloading}
        onClick={() =>
          handleDownload(document, documentName, student.name)
        }
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
          isReady
            ? "bg-[#0cbd86] text-white hover:bg-[#09a978]"
            : "cursor-not-allowed bg-slate-100 text-slate-400"
        }`}
      >
        <Download size={14} />
        {isDownloading ? "Downloading..." : "Download"}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#eef3f8] p-4 sm:p-6 lg:p-7">
      <h2 className="text-xl font-semibold text-[#07172b] sm:text-[23px]">
        Student Certificates
      </h2>

      <p className="mb-6 mt-1 text-sm text-[#91a5c1] sm:mb-7 sm:text-base">
        Download completion certificates and internship documents
      </p>

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-800">
              STUDENT CERTIFICATES
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              View and download student certificates
            </p>
          </div>

          <span className="text-xs font-medium text-slate-400">
            {students.length} Students
          </span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            Loading certificates...
          </div>
        ) : students.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-400">
              <FileText size={26} />
            </div>
            <h3 className="text-sm font-semibold text-slate-700">
              No students found
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Student certificates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3 bg-slate-50/60 p-4 sm:p-5">
            {students.map((student) => {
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

              const isExpanded = !!expandedStudents[student.studentId];

              return (
                <div
                  key={student.studentId}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Student Header */}
                  <button
                    type="button"
                    onClick={() => toggleStudent(student.studentId)}
                    className="flex w-full flex-wrap items-center justify-between gap-4 p-4 text-left sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-base font-bold text-indigo-600">
                        {student.name?.charAt(0).toUpperCase() || "S"}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-800">
                          {student.name}
                        </h3>

                        <p className="mt-1 truncate text-xs text-slate-400">
                          {student.batch || "Batch not assigned"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                        {documents.length} Documents
                      </span>

                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <ChevronDown
                          size={17}
                          className={`transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </div>
                  </button>

                  {/* Certificate Documents */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Student Certificates
                        </h4>

                        <span className="text-xs text-slate-400">
                          {documents.length} files
                        </span>
                      </div>

                      <div className="space-y-2">
                        {documents.map((item) => (
                          <div
                            key={item.name}
                            className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                                <FileText size={19} />
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-700">
                                  {item.name}
                                </p>

                                <p className="mt-1 break-all font-mono text-xs text-slate-400">
                                  {item.data?.certificateNumber || "—"}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                  Issue Date
                                </span>
                                <span className="whitespace-nowrap text-xs text-slate-600">
                                  {formatIssueDate(item.data?.issueDate)}
                                </span>
                              </div>

                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                  Status
                                </span>
                                {renderStatus(item.data?.status)}
                              </div>

                              {renderDownloadButton(
                                student,
                                item.data,
                                item.name
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Certificates;
