
import React, { useState } from "react";
import { Download, Loader2 } from "lucide-react";

import { downloadReport } from "../../services/report.service";

const reports = [
  {
    key: "attendance",
    title: "Attendance Report",
    description: "Daily, weekly, monthly attendance summary per student",
    formats: ["excel", "pdf"],
  },
  {
    key: "student",
    title: "Student Report",
    description: "Full student profile with performance metrics",
    formats: ["excel", "pdf"],
  },
  {
    key: "mentor",
    title: "Mentor Report",
    description: "Mentor-wise intern progress and evaluations",
    formats: ["pdf"],
  },
  {
    key: "college",
    title: "College Report",
    description: "College-wise student statistics and outcomes",
    formats: ["excel", "pdf"],
  },
  {
    key: "leave",
    title: "Leave Report",
    description: "Leave applications and approval status log",
    formats: ["excel"],
  },
  {
    key: "performance",
    title: "Performance Report",
    description: "Evaluation scores and skill-wise breakdown",
    formats: ["pdf"],
  },
  {
    key: "certificate",
    title: "Certificate Report",
    description: "Issued certificates with QR code verification",
    formats: ["pdf"],
  },
  {
    key: "mentorFeedback",
    title: "Mentor Feedback Report",
    description: "Student feedback for all mentors",
    formats: ["pdf"],
    params: { type: "all" },
  },
  {
    key: "companyFeedback",
    title: "Company Feedback Report",
    description: "Student-wise company feedback and ratings",
    formats: ["pdf"],
  },
];

const formatStyles = {
  excel: "bg-emerald-100 text-emerald-700 hover:bg-emerald-200",
  pdf: "bg-blue-50 text-blue-600 hover:bg-blue-100",
};

const formatLabels = {
  excel: "Excel",
  pdf: "PDF",
};

export function ReportCard({
  title,
  description,
  formats = [],
  onDownload,
  loadingFormat,
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>

      <p className="mt-1 text-xs leading-snug text-slate-400">
        {description}
      </p>

      <div className="mt-3 flex gap-2">
        {formats.map((format) => {
          const isLoading = loadingFormat === format;

          return (
            <button
              key={format}
              type="button"
              disabled={Boolean(loadingFormat)}
              onClick={() => onDownload(format)}
              className={`flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${formatStyles[format]}`}
            >
              {isLoading ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <Download size={12} strokeWidth={2.5} />
              )}

              {isLoading ? "Downloading..." : formatLabels[format]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HrReports() {
  const [loading, setLoading] = useState({});
  const [message, setMessage] = useState("");

  const handleDownload = async (report, format) => {
    const loadingKey = report.key;

    setLoading((prev) => ({
      ...prev,
      [loadingKey]: format,
    }));

    setMessage("");

    try {
      await downloadReport(
        "hr",
        report.key,
        format,
        report.params || {}
      );

      setMessage(`${report.title} downloaded successfully.`);
    } catch (error) {
      setMessage(error.message || "Report download failed.");
    } finally {
      setLoading((prev) => ({
        ...prev,
        [loadingKey]: null,
      }));
    }
  };

  return (
    <div className="min-h-screen w-full sm:p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold text-slate-900">
          Reports &amp; Analytics
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Export detailed reports in Excel or PDF format
        </p>

        {message && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
          >
            {message}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {reports.map((report) => (
            <ReportCard
              key={report.key}
              title={report.title}
              description={report.description}
              formats={report.formats}
              loadingFormat={loading[report.key]}
              onDownload={(format) =>
                handleDownload(report, format)
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default HrReports;
